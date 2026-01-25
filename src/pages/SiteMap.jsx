import React, { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../components/context/AuthContext';

// Mapbox access token from environment variable
const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;

// Helper function to create a circle polygon from center and radius
const createCirclePolygon = (center, radiusInMeters, numPoints = 64) => {
  const coords = [];
  const earthRadius = 6371000; // Earth radius in meters

  for (let i = 0; i <= numPoints; i++) {
    const angle = (i / numPoints) * 2 * Math.PI;
    const dx = radiusInMeters * Math.cos(angle);
    const dy = radiusInMeters * Math.sin(angle);

    const lat = center[1] + (dy / earthRadius) * (180 / Math.PI);
    const lng = center[0] + (dx / earthRadius) * (180 / Math.PI) / Math.cos(center[1] * Math.PI / 180);

    coords.push([lng, lat]);
  }

  return coords;
};

const SiteMap = () => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const geofenceLayersRef = useRef({});
  const workerMarkersRef = useRef([]);
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [editingGeofence, setEditingGeofence] = useState(null);
  const [geofenceRadius, setGeofenceRadius] = useState(100);
  const [saving, setSaving] = useState(false);
  const [showGeofences, setShowGeofences] = useState(true);
  const [showWorkers, setShowWorkers] = useState(true);

  // Check if user can edit geofences
  const canEditGeofence = user?.role === 'Project Manager' || user?.role === 'Owner';

  // Default center (Mumbai, India)
  const [lng] = useState(72.8777);
  const [lat] = useState(19.0760);
  const [zoom] = useState(10);

  // Fetch projects with coordinates from Supabase
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const { data, error: fetchError } = await supabase
          .from('projects')
          .select('*')
          .not('location_lat', 'is', null)
          .not('location_lng', 'is', null);

        if (fetchError) throw fetchError;
        const projectsData = data || [];
        setProjects(projectsData);

        // Create a map of project locations for quick lookup
        const projectLocationMap = {};
        projectsData.forEach(p => {
          if (p.location_lat && p.location_lng) {
            projectLocationMap[p.id] = {
              name: p.name,
              lat: p.location_lat,
              lng: p.location_lng
            };
          }
        });
        console.log('SiteMap: Project location map:', projectLocationMap);

        // Fetch ALL active workers
        const { data: workersData, error: workersError } = await supabase
          .from('workers')
          .select('*')
          .eq('is_active', true);

        console.log('SiteMap: All active workers fetched:', workersData?.length, workersData);

        if (workersError) {
          console.error('Error fetching workers:', workersError);
        } else {
          // Process workers: use current_location if available, otherwise use project location
          const workersWithLocation = (workersData || []).map((w, index) => {
            // Check if worker has valid current_location
            if (w.current_location && w.current_location.lat && w.current_location.lon) {
              console.log(`SiteMap: Worker ${w.name} has current_location:`, w.current_location);
              return {
                ...w,
                projects: { name: projectLocationMap[w.project_id]?.name || 'Unknown Project' }
              };
            }

            // Fallback: If worker has an assigned project with location, use that
            const projectLoc = projectLocationMap[w.project_id];
            if (projectLoc) {
              // Add small random offset so workers don't stack on top of each other
              const offset = 0.0003 + (index * 0.00005);
              const angle = (index * 72) * (Math.PI / 180);
              const latOffset = Math.sin(angle) * offset;
              const lngOffset = Math.cos(angle) * offset;

              console.log(`SiteMap: Worker ${w.name} using project "${projectLoc.name}" location`);
              return {
                ...w,
                current_location: {
                  lat: projectLoc.lat + latOffset,
                  lon: projectLoc.lng + lngOffset,
                  accuracy: 50
                },
                projects: { name: projectLoc.name },
                location_source: 'project_fallback'
              };
            }

            console.log(`SiteMap: Worker ${w.name} has no project_id - skipping`);
            return null;
          }).filter(w => w !== null);

          console.log('SiteMap: Workers with valid locations:', workersWithLocation.length, workersWithLocation);
          setWorkers(workersWithLocation);
        }
      } catch (err) {
        console.error('Error fetching projects:', err);
        setError('Failed to load project locations');
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // Initialize map
  useEffect(() => {
    if (map.current) return;
    if (!mapContainer.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [lng, lat],
      zoom: zoom,
      attributionControl: true,
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.current.addControl(new mapboxgl.FullscreenControl(), 'top-right');
    map.current.addControl(
      new mapboxgl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: true,
        showUserHeading: true,
      }),
      'top-right'
    );

    // Cleanup on unmount
    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [lng, lat, zoom]);

  // Add geofence circles to the map
  const addGeofenceCircle = useCallback((project, isEditing = false) => {
    if (!map.current || !project.location_lat || !project.location_lng) return;

    const sourceId = `geofence-source-${project.id}`;
    const fillLayerId = `geofence-fill-${project.id}`;
    const lineLayerId = `geofence-line-${project.id}`;
    const radius = isEditing ? geofenceRadius : (project.geofence_radius || 100);

    // Remove existing layers if any
    if (map.current.getSource(sourceId)) {
      if (map.current.getLayer(fillLayerId)) map.current.removeLayer(fillLayerId);
      if (map.current.getLayer(lineLayerId)) map.current.removeLayer(lineLayerId);
      map.current.removeSource(sourceId);
    }

    const center = [project.location_lng, project.location_lat];
    const circleCoords = createCirclePolygon(center, radius);

    // Add source
    map.current.addSource(sourceId, {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [circleCoords]
        },
        properties: {
          projectId: project.id,
          projectName: project.name
        }
      }
    });

    // Get color based on status
    const color = getGeofenceColor(project.status, isEditing);

    // Add fill layer
    map.current.addLayer({
      id: fillLayerId,
      type: 'fill',
      source: sourceId,
      paint: {
        'fill-color': color,
        'fill-opacity': isEditing ? 0.4 : 0.2
      }
    });

    // Add border layer
    map.current.addLayer({
      id: lineLayerId,
      type: 'line',
      source: sourceId,
      paint: {
        'line-color': color,
        'line-width': isEditing ? 3 : 2,
        'line-dasharray': isEditing ? [2, 2] : [1]
      }
    });

    // Store layer references
    geofenceLayersRef.current[project.id] = { sourceId, fillLayerId, lineLayerId };
  }, [geofenceRadius]);

  // Update geofence when radius changes during editing
  useEffect(() => {
    if (editingGeofence && map.current) {
      addGeofenceCircle(editingGeofence, true);
    }
  }, [geofenceRadius, editingGeofence, addGeofenceCircle]);

  // Add markers and geofences when projects are loaded
  useEffect(() => {
    if (!map.current || projects.length === 0) return;

    // Wait for map to load
    const onMapLoad = () => {
      // Remove existing markers
      const existingMarkers = document.querySelectorAll('.mapboxgl-marker');
      existingMarkers.forEach((marker) => marker.remove());

      // Create bounds to fit all markers
      const bounds = new mapboxgl.LngLatBounds();

      projects.forEach((project) => {
        if (project.location_lat && project.location_lng) {
          // Add geofence circle
          if (showGeofences && editingGeofence?.id !== project.id) {
            addGeofenceCircle(project, false);
          }

          // Create custom marker element
          const markerEl = document.createElement('div');
          markerEl.className = 'custom-marker';
          markerEl.innerHTML = `
            <div class="marker-pin ${getStatusColor(project.status)}">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5">
                <path fill-rule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd" />
              </svg>
            </div>
          `;

          // Create popup
          const popup = new mapboxgl.Popup({ offset: 25, closeButton: false }).setHTML(`
            <div class="popup-content">
              <h3 class="popup-title">${project.name}</h3>
              <p class="popup-location">${project.location || 'No location'}</p>
              <span class="popup-status ${getStatusBadgeColor(project.status)}">${project.status}</span>
              ${project.geofence_radius ? `<p class="popup-radius">Geofence: ${project.geofence_radius}m radius</p>` : ''}
            </div>
          `);

          // Add marker to map
          new mapboxgl.Marker({ element: markerEl, anchor: 'bottom' })
            .setLngLat([project.location_lng, project.location_lat])
            .setPopup(popup)
            .addTo(map.current);

          // Add click event
          markerEl.addEventListener('click', () => {
            setSelectedProject(project);
            setGeofenceRadius(project.geofence_radius || 100);
          });

          // Extend bounds
          bounds.extend([project.location_lng, project.location_lat]);
        }
      });

      // Fit map to bounds if we have markers
      if (projects.length > 0 && !bounds.isEmpty()) {
        map.current.fitBounds(bounds, {
          padding: { top: 50, bottom: 50, left: 50, right: 50 },
          maxZoom: 13,
        });
      }
    };

    if (map.current.isStyleLoaded()) {
      onMapLoad();
    } else {
      map.current.on('load', onMapLoad);
    }

    return () => {
      if (map.current) {
        map.current.off('load', onMapLoad);
      }
    };
  }, [projects, showGeofences, addGeofenceCircle, editingGeofence]);

  // Add worker markers when workers are loaded
  useEffect(() => {
    console.log('SiteMap: Worker markers useEffect triggered', {
      showWorkers,
      workersCount: workers.length,
      mapReady: !!map.current,
      styleLoaded: map.current?.isStyleLoaded()
    });

    // Early return if workers toggle is off
    if (!showWorkers) {
      workerMarkersRef.current.forEach(marker => marker.remove());
      workerMarkersRef.current = [];
      return;
    }

    // Wait for map to be initialized
    if (!map.current) {
      console.log('SiteMap: Map not ready yet');
      return;
    }

    const addWorkerMarkers = () => {
      console.log('SiteMap: addWorkerMarkers called with', workers.length, 'workers');

      // Remove existing worker markers
      workerMarkersRef.current.forEach(marker => marker.remove());
      workerMarkersRef.current = [];

      if (workers.length === 0) {
        console.log('SiteMap: No workers to display');
        return;
      }

      workers.forEach((worker, index) => {
        const location = worker.current_location;
        console.log(`SiteMap: Worker ${index + 1}/${workers.length}:`, worker.name, 'location:', location);

        if (location && location.lat && location.lon) {
          // Create worker marker element
          const markerEl = document.createElement('div');
          markerEl.className = 'worker-marker';
          markerEl.innerHTML = `
            <div class="worker-pin">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path fill-rule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clip-rule="evenodd" />
              </svg>
            </div>
          `;

          // Format timestamp
          const lastUpdate = worker.location_updated_at
            ? new Date(worker.location_updated_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
            : 'Recently';

          // Determine location status
          const locationStatus = worker.location_source === 'project_fallback'
            ? 'At Project Site'
            : 'GPS Tracked';

          // Create popup for worker
          const popup = new mapboxgl.Popup({ offset: 25, closeButton: false }).setHTML(`
            <div class="popup-content worker-popup">
              <h3 class="popup-title">${worker.name}</h3>
              <p class="popup-role">${worker.role || 'Site Engineer'}</p>
              <p class="popup-location">${worker.projects?.name || 'No project assigned'}</p>
              <p class="popup-time">Last seen: ${lastUpdate}</p>
              <span class="popup-status badge-worker">${locationStatus}</span>
            </div>
          `);

          // Add marker to map
          const marker = new mapboxgl.Marker({ element: markerEl, anchor: 'bottom' })
            .setLngLat([location.lon, location.lat])
            .setPopup(popup)
            .addTo(map.current);

          console.log(`SiteMap: Added marker for ${worker.name} at [${location.lon}, ${location.lat}]`);

          // Add click event
          markerEl.addEventListener('click', () => {
            setSelectedWorker(worker);
            setSelectedProject(null);
          });

          workerMarkersRef.current.push(marker);
        }
      });

      console.log('SiteMap: Total worker markers created:', workerMarkersRef.current.length);
    };

    if (map.current.isStyleLoaded()) {
      console.log('SiteMap: Map style already loaded, adding markers now');
      addWorkerMarkers();
    } else {
      console.log('SiteMap: Waiting for map style to load...');
      map.current.on('load', addWorkerMarkers);
    }

    return () => {
      if (map.current) {
        map.current.off('load', addWorkerMarkers);
      }
    };
  }, [workers, showWorkers]);

  // Start editing geofence
  const handleEditGeofence = (project) => {
    setEditingGeofence(project);
    setGeofenceRadius(project.geofence_radius || 100);

    // Zoom to the project location
    if (map.current) {
      map.current.flyTo({
        center: [project.location_lng, project.location_lat],
        zoom: 15,
        duration: 1000
      });
    }
  };

  // Save geofence radius
  const handleSaveGeofence = async () => {
    if (!editingGeofence) return;

    try {
      setSaving(true);
      const { error: updateError } = await supabase
        .from('projects')
        .update({ geofence_radius: geofenceRadius })
        .eq('id', editingGeofence.id);

      if (updateError) throw updateError;

      // Update local state
      setProjects(prev => prev.map(p =>
        p.id === editingGeofence.id
          ? { ...p, geofence_radius: geofenceRadius }
          : p
      ));

      // Update the geofence circle with saved radius
      addGeofenceCircle({ ...editingGeofence, geofence_radius: geofenceRadius }, false);

      setEditingGeofence(null);
      setSelectedProject(prev => prev?.id === editingGeofence.id
        ? { ...prev, geofence_radius: geofenceRadius }
        : prev
      );
    } catch (err) {
      console.error('Error saving geofence:', err);
      alert('Failed to save geofence. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    if (editingGeofence) {
      // Restore original geofence
      addGeofenceCircle(editingGeofence, false);
    }
    setEditingGeofence(null);
    setGeofenceRadius(selectedProject?.geofence_radius || 100);
  };

  // Helper functions
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'in progress':
        return 'marker-active';
      case 'completed':
        return 'marker-completed';
      case 'on hold':
        return 'marker-on-hold';
      case 'planning':
        return 'marker-planning';
      default:
        return 'marker-default';
    }
  };

  const getGeofenceColor = (status, isEditing) => {
    if (isEditing) return '#8b5cf6'; // Purple for editing
    switch (status?.toLowerCase()) {
      case 'active':
      case 'in progress':
        return '#10b981';
      case 'completed':
        return '#6366f1';
      case 'on hold':
        return '#f59e0b';
      case 'planning':
        return '#3b82f6';
      default:
        return '#64748b';
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'in progress':
        return 'badge-active';
      case 'completed':
        return 'badge-completed';
      case 'on hold':
        return 'badge-on-hold';
      case 'planning':
        return 'badge-planning';
      default:
        return 'badge-default';
    }
  };

  const formatBudget = (budget) => {
    if (budget >= 10000000) {
      return `${(budget / 10000000).toFixed(2)} Cr`;
    } else if (budget >= 100000) {
      return `${(budget / 100000).toFixed(2)} L`;
    }
    return budget.toLocaleString('en-IN');
  };

  return (
    <div className="site-map-container">
      {/* Header */}
      <div className="map-header">
        <div>
          <h1 className="map-title">Site Map</h1>
          <p className="map-subtitle">View project locations and geofence boundaries</p>
        </div>
        <div className="header-actions">
          <label className="toggle-geofence">
            <input
              type="checkbox"
              checked={showGeofences}
              onChange={(e) => setShowGeofences(e.target.checked)}
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">Show Geofences</span>
          </label>
          <label className="toggle-geofence">
            <input
              type="checkbox"
              checked={showWorkers}
              onChange={(e) => setShowWorkers(e.target.checked)}
            />
            <span className="toggle-slider toggle-workers"></span>
            <span className="toggle-label">Show Site Engineers</span>
          </label>
          <div className="map-legend">
            <div className="legend-item">
              <span className="legend-dot active"></span>
              <span>Active</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot completed"></span>
              <span>Completed</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot on-hold"></span>
              <span>On Hold</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot worker"></span>
              <span>Site Engineers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="map-loading">
          <div className="loading-spinner"></div>
          <p>Loading project locations...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="map-error">
          <p>{error}</p>
        </div>
      )}

      {/* Map Container */}
      <div className="map-wrapper">
        <div ref={mapContainer} className="map-container" />

        {/* Project & Worker Count Badge */}
        <div className="project-count-badge">
          <span>{projects.length}</span> Projects {showWorkers && workers.length > 0 && <> • <span>{workers.length}</span> Site Engineers</>}
        </div>

        {/* Geofence Edit Panel */}
        {editingGeofence && (
          <div className="geofence-edit-panel">
            <div className="edit-panel-header">
              <h3>Edit Geofence</h3>
              <p>{editingGeofence.name}</p>
            </div>
            <div className="edit-panel-content">
              <div className="radius-control">
                <label>Boundary Radius</label>
                <div className="radius-input-group">
                  <input
                    type="range"
                    min="50"
                    max="1000"
                    step="10"
                    value={geofenceRadius}
                    onChange={(e) => setGeofenceRadius(Number(e.target.value))}
                    className="radius-slider"
                  />
                  <div className="radius-value">
                    <input
                      type="number"
                      min="50"
                      max="1000"
                      value={geofenceRadius}
                      onChange={(e) => setGeofenceRadius(Number(e.target.value))}
                      className="radius-number-input"
                    />
                    <span>meters</span>
                  </div>
                </div>
                <p className="radius-hint">Drag the slider or enter a value to adjust the boundary</p>
              </div>
              <div className="edit-panel-actions">
                <button onClick={handleCancelEdit} className="btn-cancel" disabled={saving}>
                  Cancel
                </button>
                <button onClick={handleSaveGeofence} className="btn-save" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Boundary'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Selected Project Panel */}
      {selectedProject && !editingGeofence && (
        <div className="selected-project-panel">
          <div className="panel-header">
            <h3>{selectedProject.name}</h3>
            <button onClick={() => setSelectedProject(null)} className="close-btn">
              ×
            </button>
          </div>
          <div className="panel-content">
            <p className="project-location">{selectedProject.location}</p>
            <div className="project-details">
              <div className="detail-item">
                <span className="detail-label">Status</span>
                <span className={`status-badge ${getStatusBadgeColor(selectedProject.status)}`}>
                  {selectedProject.status}
                </span>
              </div>
              {selectedProject.budget && (
                <div className="detail-item">
                  <span className="detail-label">Budget</span>
                  <span className="detail-value">₹{formatBudget(selectedProject.budget)}</span>
                </div>
              )}
              <div className="detail-item">
                <span className="detail-label">Geofence</span>
                <span className="detail-value">{selectedProject.geofence_radius || 100}m radius</span>
              </div>
              {selectedProject.progress !== undefined && (
                <div className="detail-item">
                  <span className="detail-label">Progress</span>
                  <div className="progress-bar-container">
                    <div
                      className="progress-bar"
                      style={{ width: `${selectedProject.progress}%` }}
                    ></div>
                  </div>
                  <span className="progress-text">{selectedProject.progress}%</span>
                </div>
              )}
            </div>
            {canEditGeofence && (
              <button
                onClick={() => handleEditGeofence(selectedProject)}
                className="btn-edit-geofence"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" />
                </svg>
                Edit Site Boundary
              </button>
            )}
          </div>
        </div>
      )}

      {/* Inline Styles */}
      <style>{`
        .site-map-container {
          height: calc(100vh - 8rem);
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .map-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .map-title {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1e293b;
          margin: 0;
        }

        .map-subtitle {
          font-size: 0.875rem;
          color: #64748b;
          margin: 0.25rem 0 0;
        }

        .header-actions {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.75rem;
        }

        .toggle-geofence {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          user-select: none;
        }

        .toggle-geofence input {
          display: none;
        }

        .toggle-slider {
          width: 2.5rem;
          height: 1.25rem;
          background: #cbd5e1;
          border-radius: 1rem;
          position: relative;
          transition: background 0.3s;
        }

        .toggle-slider::after {
          content: '';
          position: absolute;
          width: 1rem;
          height: 1rem;
          background: white;
          border-radius: 50%;
          top: 0.125rem;
          left: 0.125rem;
          transition: transform 0.3s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }

        .toggle-geofence input:checked + .toggle-slider {
          background: #6366f1;
        }

        .toggle-geofence input:checked + .toggle-slider::after {
          transform: translateX(1.25rem);
        }

        .toggle-label {
          font-size: 0.875rem;
          color: #475569;
          font-weight: 500;
        }

        .map-legend {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.75rem;
          color: #475569;
        }

        .legend-dot {
          width: 0.75rem;
          height: 0.75rem;
          border-radius: 50%;
        }

        .legend-dot.active { background: #10b981; }
        .legend-dot.completed { background: #6366f1; }
        .legend-dot.on-hold { background: #f59e0b; }
        .legend-dot.planning { background: #3b82f6; }
        .legend-dot.worker { background: #ec4899; }

        .toggle-geofence input:checked + .toggle-workers {
          background: #ec4899;
        }

        /* Worker Markers */
        .worker-marker {
          cursor: pointer;
        }

        .worker-pin {
          width: 2rem;
          height: 2rem;
          background: linear-gradient(135deg, #ec4899, #db2777);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 2px 8px rgba(236, 72, 153, 0.4);
          transition: transform 0.2s, box-shadow 0.2s;
          border: 2px solid white;
        }

        .worker-pin svg {
          width: 1.1rem;
          height: 1.1rem;
        }

        .worker-marker:hover .worker-pin {
          transform: scale(1.15);
          box-shadow: 0 4px 12px rgba(236, 72, 153, 0.5);
        }

        .worker-popup .popup-time {
          font-size: 0.75rem;
          color: #64748b;
          margin: 0.25rem 0;
        }

        .worker-popup .popup-role {
          font-size: 0.75rem;
          color: #8b5cf6;
          font-weight: 600;
          margin: 0.125rem 0;
        }

        .badge-worker {
          background: linear-gradient(135deg, #ec4899, #db2777);
          color: white;
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          font-size: 0.7rem;
          font-weight: 600;
        }

        .map-wrapper {
          flex: 1;
          position: relative;
          border-radius: 1rem;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
        }

        .map-container {
          width: 100%;
          height: 100%;
          min-height: 400px;
        }

        .map-loading, .map-error {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
          z-index: 10;
          background: white;
          padding: 2rem;
          border-radius: 1rem;
          box-shadow: 0 10px 25px -5px rgb(0 0 0 / 0.1);
        }

        .loading-spinner {
          width: 2.5rem;
          height: 2.5rem;
          border: 3px solid #e2e8f0;
          border-top-color: #6366f1;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .map-error {
          color: #ef4444;
        }

        .project-count-badge {
          position: absolute;
          bottom: 1.5rem;
          left: 1.5rem;
          background: white;
          padding: 0.5rem 1rem;
          border-radius: 2rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: #1e293b;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
          z-index: 5;
        }

        .project-count-badge span {
          font-weight: 700;
          color: #6366f1;
        }

        /* Geofence Edit Panel */
        .geofence-edit-panel {
          position: absolute;
          top: 1rem;
          left: 1rem;
          width: 320px;
          background: white;
          border-radius: 1rem;
          box-shadow: 0 10px 25px -5px rgb(0 0 0 / 0.15);
          z-index: 15;
          overflow: hidden;
        }

        .edit-panel-header {
          padding: 1rem 1.25rem;
          background: linear-gradient(135deg, #8b5cf6, #7c3aed);
          color: white;
        }

        .edit-panel-header h3 {
          margin: 0;
          font-size: 1rem;
          font-weight: 600;
        }

        .edit-panel-header p {
          margin: 0.25rem 0 0;
          font-size: 0.875rem;
          opacity: 0.9;
        }

        .edit-panel-content {
          padding: 1.25rem;
        }

        .radius-control {
          margin-bottom: 1.25rem;
        }

        .radius-control label {
          display: block;
          font-size: 0.875rem;
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 0.75rem;
        }

        .radius-input-group {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .radius-slider {
          width: 100%;
          height: 0.5rem;
          -webkit-appearance: none;
          appearance: none;
          background: linear-gradient(to right, #8b5cf6 0%, #8b5cf6 var(--progress, 50%), #e2e8f0 var(--progress, 50%), #e2e8f0 100%);
          border-radius: 0.25rem;
          outline: none;
        }

        .radius-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 1.25rem;
          height: 1.25rem;
          background: white;
          border: 3px solid #8b5cf6;
          border-radius: 50%;
          cursor: grab;
          box-shadow: 0 2px 6px rgba(0,0,0,0.15);
          transition: transform 0.2s;
        }

        .radius-slider::-webkit-slider-thumb:hover {
          transform: scale(1.1);
        }

        .radius-slider::-webkit-slider-thumb:active {
          cursor: grabbing;
        }

        .radius-value {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .radius-number-input {
          width: 80px;
          padding: 0.5rem 0.75rem;
          border: 1px solid #e2e8f0;
          border-radius: 0.5rem;
          font-size: 1rem;
          font-weight: 600;
          color: #1e293b;
          text-align: center;
        }

        .radius-number-input:focus {
          outline: none;
          border-color: #8b5cf6;
          box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
        }

        .radius-value span {
          font-size: 0.875rem;
          color: #64748b;
        }

        .radius-hint {
          margin: 0.5rem 0 0;
          font-size: 0.75rem;
          color: #94a3b8;
        }

        .edit-panel-actions {
          display: flex;
          gap: 0.75rem;
        }

        .btn-cancel, .btn-save {
          flex: 1;
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-cancel {
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          color: #475569;
        }

        .btn-cancel:hover:not(:disabled) {
          background: #e2e8f0;
        }

        .btn-save {
          background: linear-gradient(135deg, #8b5cf6, #7c3aed);
          border: none;
          color: white;
        }

        .btn-save:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.35);
        }

        .btn-cancel:disabled, .btn-save:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Custom Marker Styles */
        .custom-marker {
          cursor: pointer;
          transition: transform 0.2s ease;
        }

        .custom-marker:hover {
          transform: scale(1.1);
        }

        .marker-pin {
          width: 2.5rem;
          height: 2.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.2);
        }

        .marker-pin svg {
          transform: rotate(45deg);
          color: white;
          width: 1.25rem;
          height: 1.25rem;
        }

        .marker-active { background: linear-gradient(135deg, #10b981, #059669); }
        .marker-completed { background: linear-gradient(135deg, #6366f1, #4f46e5); }
        .marker-on-hold { background: linear-gradient(135deg, #f59e0b, #d97706); }
        .marker-planning { background: linear-gradient(135deg, #3b82f6, #2563eb); }
        .marker-default { background: linear-gradient(135deg, #64748b, #475569); }

        /* Popup Styles */
        .mapboxgl-popup-content {
          padding: 0;
          border-radius: 0.75rem;
          overflow: hidden;
          box-shadow: 0 10px 25px -5px rgb(0 0 0 / 0.15);
        }

        .popup-content {
          padding: 1rem;
          min-width: 180px;
        }

        .popup-title {
          font-size: 0.9375rem;
          font-weight: 600;
          color: #1e293b;
          margin: 0 0 0.25rem;
        }

        .popup-location {
          font-size: 0.75rem;
          color: #64748b;
          margin: 0 0 0.5rem;
        }

        .popup-status {
          display: inline-block;
          padding: 0.25rem 0.625rem;
          border-radius: 1rem;
          font-size: 0.6875rem;
          font-weight: 500;
          text-transform: capitalize;
        }

        .popup-radius {
          margin: 0.5rem 0 0;
          font-size: 0.75rem;
          color: #8b5cf6;
          font-weight: 500;
        }

        .badge-active { background: #d1fae5; color: #065f46; }
        .badge-completed { background: #e0e7ff; color: #3730a3; }
        .badge-on-hold { background: #fef3c7; color: #92400e; }
        .badge-planning { background: #dbeafe; color: #1e40af; }
        .badge-default { background: #f1f5f9; color: #475569; }

        /* Selected Project Panel */
        .selected-project-panel {
          position: absolute;
          top: 1rem;
          right: 4rem;
          width: 300px;
          background: white;
          border-radius: 1rem;
          box-shadow: 0 10px 25px -5px rgb(0 0 0 / 0.15);
          z-index: 10;
          overflow: hidden;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          color: white;
        }

        .panel-header h3 {
          margin: 0;
          font-size: 1rem;
          font-weight: 600;
        }

        .close-btn {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: white;
          width: 1.75rem;
          height: 1.75rem;
          border-radius: 50%;
          font-size: 1.25rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s;
        }

        .close-btn:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .panel-content {
          padding: 1rem;
        }

        .project-location {
          font-size: 0.875rem;
          color: #64748b;
          margin: 0 0 1rem;
        }

        .project-details {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .detail-label {
          font-size: 0.75rem;
          color: #94a3b8;
          min-width: 60px;
        }

        .detail-value {
          font-size: 0.875rem;
          font-weight: 500;
          color: #1e293b;
        }

        .status-badge {
          padding: 0.25rem 0.5rem;
          border-radius: 0.375rem;
          font-size: 0.75rem;
          font-weight: 500;
        }

        .progress-bar-container {
          flex: 1;
          height: 0.5rem;
          background: #e2e8f0;
          border-radius: 0.25rem;
          overflow: hidden;
        }

        .progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #6366f1, #8b5cf6);
          border-radius: 0.25rem;
          transition: width 0.3s ease;
        }

        .progress-text {
          font-size: 0.75rem;
          font-weight: 500;
          color: #6366f1;
          min-width: 32px;
          text-align: right;
        }

        .btn-edit-geofence {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: linear-gradient(135deg, #8b5cf6, #7c3aed);
          border: none;
          border-radius: 0.5rem;
          color: white;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-edit-geofence:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.35);
        }

        .btn-edit-geofence svg {
          width: 1rem;
          height: 1rem;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .site-map-container {
            height: calc(100vh - 6rem);
          }

          .map-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .header-actions {
            align-items: flex-start;
          }

          .selected-project-panel {
            top: auto;
            bottom: 1rem;
            right: 1rem;
            left: 1rem;
            width: auto;
          }

          .geofence-edit-panel {
            top: auto;
            bottom: 1rem;
            left: 1rem;
            right: 1rem;
            width: auto;
          }
        }
      `}</style>
    </div>
  );
};

export default SiteMap;

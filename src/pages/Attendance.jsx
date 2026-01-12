import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNetwork } from '../context/NetworkContext';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { LocationIcon, CheckIcon, ClockIcon } from '../components/ui/Icons';
import { geolocation } from '../utils/geolocation';
import { dbOperations, syncQueue } from '../utils/db';
import { formatTime, formatDate } from '../utils/helpers';
import { mockSiteLocations } from '../data/mockData';

const Attendance = () => {
  const { user } = useAuth();
  const { isOnline } = useNetwork();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);

  useEffect(() => {
    loadTodayAttendance();
    loadAttendanceHistory();
  }, []);

  const loadTodayAttendance = async () => {
    try {
      const records = await dbOperations.getAll('attendance');
      const today = new Date().toISOString().split('T')[0];
      const todayRecord = records.find(r => 
        r.userId === user.id && r.date === today
      );
      
      if (todayRecord) {
        setTodayAttendance(todayRecord);
        setIsCheckedIn(!todayRecord.checkOut);
      }
    } catch (err) {
      console.error('Error loading attendance:', err);
    }
  };

  const loadAttendanceHistory = async () => {
    try {
      const records = await dbOperations.getByIndex('attendance', 'userId', user.id);
      setAttendanceHistory(records.slice(0, 10));
    } catch (err) {
      console.error('Error loading history:', err);
    }
  };

  const getCurrentPosition = async () => {
    setLoading(true);
    setError('');
    
    try {
      const position = await geolocation.getCurrentPosition();
      setCurrentLocation(position);
      return position;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    const position = await getCurrentPosition();
    if (!position) return;

    // Simulate geofence check (in production, use actual project location)
    const projectLocation = mockSiteLocations['proj-1']; // Use actual project
    const isInGeofence = geolocation.isWithinGeofence(
      position.latitude,
      position.longitude,
      projectLocation.lat,
      projectLocation.lon,
      projectLocation.radius
    );

    if (!isInGeofence) {
      setError('You are not within the project site boundary. Please move closer to the site.');
      return;
    }

    try {
      const attendanceData = {
        userId: user.id,
        userName: user.name,
        role: user.role,
        date: new Date().toISOString().split('T')[0],
        checkIn: new Date().toISOString(),
        checkOut: null,
        location: {
          lat: position.latitude,
          lon: position.longitude,
          accuracy: position.accuracy
        },
        projectId: 'proj-1', // In production, select from dropdown
        synced: isOnline
      };

      const id = await dbOperations.add('attendance', attendanceData);
      
      if (!isOnline) {
        await syncQueue.add('attendance', { ...attendanceData, originalId: id }, 'create');
      }

      setIsCheckedIn(true);
      setTodayAttendance({ ...attendanceData, id });
      setError('');
      
    } catch (err) {
      setError('Failed to check in. Please try again.');
      console.error(err);
    }
  };

  const handleCheckOut = async () => {
    const position = await getCurrentPosition();
    if (!position) return;

    try {
      const updatedAttendance = {
        ...todayAttendance,
        checkOut: new Date().toISOString(),
        checkOutLocation: {
          lat: position.latitude,
          lon: position.longitude,
          accuracy: position.accuracy
        },
        synced: isOnline
      };

      const checkInTime = new Date(todayAttendance.checkIn);
      const checkOutTime = new Date();
      const workHours = ((checkOutTime - checkInTime) / (1000 * 60 * 60)).toFixed(2);
      updatedAttendance.workHours = parseFloat(workHours);

      await dbOperations.update('attendance', updatedAttendance);
      
      if (!isOnline) {
        await syncQueue.add('attendance', updatedAttendance, 'update');
      }

      setIsCheckedIn(false);
      setTodayAttendance(updatedAttendance);
      loadAttendanceHistory();
      
    } catch (err) {
      setError('Failed to check out. Please try again.');
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">GPS Attendance</h1>
        <p className="text-gray-600 mt-1">Mark your attendance with GPS verification</p>
      </div>

      {/* Current Status Card */}
      <Card>
        <CardContent>
          <div className="text-center py-6">
            <div className={`inline-flex w-20 h-20 rounded-full ${isCheckedIn ? 'bg-green-100' : 'bg-gray-100'} items-center justify-center mb-4`}>
              {isCheckedIn ? (
                <CheckIcon className="w-10 h-10 text-green-600" />
              ) : (
                <ClockIcon className="w-10 h-10 text-gray-400" />
              )}
            </div>
            
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {isCheckedIn ? 'You are checked in' : 'Not checked in'}
            </h2>
            
            {todayAttendance?.checkIn && (
              <div className="text-sm text-gray-600 mb-4">
                <p>Check-in time: {formatTime(todayAttendance.checkIn)}</p>
                {todayAttendance.checkOut && (
                  <>
                    <p>Check-out time: {formatTime(todayAttendance.checkOut)}</p>
                    <p className="font-medium text-green-600 mt-2">
                      Work hours: {todayAttendance.workHours} hours
                    </p>
                  </>
                )}
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
                {error}
              </div>
            )}

            {currentLocation && (
              <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg mb-4 text-sm text-left">
                <div className="flex items-start gap-2">
                  <LocationIcon className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900">Current Location</p>
                    <p className="text-blue-700">
                      Lat: {currentLocation.latitude.toFixed(6)}, 
                      Lon: {currentLocation.longitude.toFixed(6)}
                    </p>
                    <p className="text-blue-600 text-xs mt-1">
                      Accuracy: ±{currentLocation.accuracy.toFixed(0)} meters
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-center">
              {!isCheckedIn ? (
                <Button
                  onClick={handleCheckIn}
                  disabled={loading}
                  variant="success"
                  size="lg"
                  icon={<LocationIcon className="w-5 h-5" />}
                >
                  {loading ? 'Getting Location...' : 'Check In'}
                </Button>
              ) : (
                <Button
                  onClick={handleCheckOut}
                  disabled={loading}
                  variant="danger"
                  size="lg"
                  icon={<LocationIcon className="w-5 h-5" />}
                >
                  {loading ? 'Getting Location...' : 'Check Out'}
                </Button>
              )}
              
              <Button
                onClick={getCurrentPosition}
                disabled={loading}
                variant="outline"
                size="lg"
                icon={<LocationIcon className="w-5 h-5" />}
              >
                Refresh Location
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance History */}
      <Card>
        <CardTitle>Attendance History</CardTitle>
        <CardContent>
          <div className="space-y-3 mt-4">
            {attendanceHistory.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No attendance records yet</p>
            ) : (
              attendanceHistory.map((record) => (
                <div key={record.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{formatDate(record.date, 'date')}</p>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                      <span>In: {formatTime(record.checkIn)}</span>
                      {record.checkOut && <span>Out: {formatTime(record.checkOut)}</span>}
                      {record.workHours && (
                        <span className="text-green-600 font-medium">
                          {record.workHours}h
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {record.synced ? (
                      <Badge variant="success">Synced</Badge>
                    ) : (
                      <Badge variant="warning">Pending Sync</Badge>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardTitle>How GPS Attendance Works</CardTitle>
        <CardContent>
          <div className="space-y-3 mt-4 text-sm text-gray-600">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary-600 font-bold text-xs">1</span>
              </div>
              <p>Click "Check In" when you arrive at the project site</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary-600 font-bold text-xs">2</span>
              </div>
              <p>Allow location access when prompted by your browser</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary-600 font-bold text-xs">3</span>
              </div>
              <p>System verifies you are within the project site boundary</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary-600 font-bold text-xs">4</span>
              </div>
              <p>Click "Check Out" when leaving the site to calculate work hours</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-primary-600 font-bold text-xs">5</span>
              </div>
              <p>Data is saved locally if offline and synced automatically when online</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Attendance;

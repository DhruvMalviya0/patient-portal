'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import apiService from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, Clock, DollarSign, Download, Eye, X } from 'lucide-react'
import { toast } from 'sonner'

export default function BookingsPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [upcomingBookings, setUpcomingBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('history')

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }
    loadBookings()
  }, [user, activeTab])

  const loadBookings = async () => {
    try {
      setLoading(true)
      if (activeTab === 'history') {
        const response = await apiService.getBookingHistory()
        setBookings(response.data || [])
      } else {
        const response = await apiService.getUpcomingBookings()
        setUpcomingBookings(response.data || [])
      }
    } catch (error) {
      console.error('Failed to load bookings:', error)
      toast.error('Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelBooking = async (bookingId, reason = 'Cancelled by user') => {
    try {
      await apiService.cancelBooking(bookingId, reason)
      toast.success('Booking cancelled successfully')
      loadBookings()
    } catch (error) {
      console.error('Failed to cancel booking:', error)
      toast.error(error.message || 'Failed to cancel booking')
    }
  }

  const handleDownloadReport = async (bookingId) => {
    try {
      await apiService.downloadReport(bookingId)
      toast.success('Report downloaded successfully')
    } catch (error) {
      console.error('Failed to download report:', error)
      toast.error(error.message || 'Failed to download report')
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price)
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      'confirmed': { variant: 'default', text: 'Confirmed' },
      'completed': { variant: 'secondary', text: 'Completed' },
      'cancelled': { variant: 'destructive', text: 'Cancelled' },
      'pending': { variant: 'outline', text: 'Pending' }
    }
    
    const config = statusConfig[status] || { variant: 'outline', text: status }
    return <Badge variant={config.variant}>{config.text}</Badge>
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
          <p className="text-gray-600">Manage your lab test appointments and view results</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="history">Booking History</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming Bookings</TabsTrigger>
          </TabsList>

          <TabsContent value="history" className="mt-6">
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No booking history</h3>
                <p className="text-gray-600">You haven't made any bookings yet.</p>
                <Button 
                  onClick={() => router.push('/lab-tests')}
                  className="mt-4"
                >
                  Browse Tests
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <Card key={booking._id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{booking.labTest.name}</CardTitle>
                          <CardDescription>
                            Booking ID: {booking.bookingRef}
                          </CardDescription>
                        </div>
                        {getStatusBadge(booking.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="space-y-2">
                          <div className="flex items-center text-sm text-gray-600">
                            <Calendar className="h-4 w-4 mr-2" />
                            <span>Scheduled: {formatDate(booking.scheduledDate)}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <DollarSign className="h-4 w-4 mr-2" />
                            <span>Amount: {formatPrice(booking.amount)}</span>
                          </div>
                          {booking.notes && (
                            <div className="text-sm text-gray-600">
                              <strong>Notes:</strong> {booking.notes}
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center text-sm text-gray-600">
                            <Clock className="h-4 w-4 mr-2" />
                            <span>Results: {formatDate(booking.resultsReadyDate || booking.scheduledDate)}</span>
                          </div>
                          {booking.testResults && (
                            <div className="text-sm text-gray-600">
                              <strong>Results:</strong> {booking.testResults.summary}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        {booking.status === 'completed' && booking.testResults && (
                          <Button
                            onClick={() => handleDownloadReport(booking._id)}
                            variant="outline"
                            size="sm"
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download Report
                          </Button>
                        )}
                        
                        {booking.status === 'confirmed' && booking.canBeCancelled && (
                          <Button
                            onClick={() => handleCancelBooking(booking._id)}
                            variant="destructive"
                            size="sm"
                          >
                            <X className="h-4 w-4 mr-2" />
                            Cancel Booking
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="upcoming" className="mt-6">
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : upcomingBookings.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming bookings</h3>
                <p className="text-gray-600">You don't have any upcoming appointments.</p>
                <Button 
                  onClick={() => router.push('/lab-tests')}
                  className="mt-4"
                >
                  Book a Test
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingBookings.map((booking) => (
                  <Card key={booking._id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{booking.labTest.name}</CardTitle>
                          <CardDescription>
                            Booking ID: {booking.bookingRef}
                          </CardDescription>
                        </div>
                        {getStatusBadge(booking.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="space-y-2">
                          <div className="flex items-center text-sm text-gray-600">
                            <Calendar className="h-4 w-4 mr-2" />
                            <span>Scheduled: {formatDate(booking.scheduledDate)}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <DollarSign className="h-4 w-4 mr-2" />
                            <span>Amount: {formatPrice(booking.amount)}</span>
                          </div>
                          {booking.notes && (
                            <div className="text-sm text-gray-600">
                              <strong>Notes:</strong> {booking.notes}
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center text-sm text-gray-600">
                            <Clock className="h-4 w-4 mr-2" />
                            <span>Results Expected: {formatDate(booking.resultsReadyDate || booking.scheduledDate)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        {booking.status === 'confirmed' && booking.canBeCancelled && (
                          <Button
                            onClick={() => handleCancelBooking(booking._id)}
                            variant="destructive"
                            size="sm"
                          >
                            <X className="h-4 w-4 mr-2" />
                            Cancel Booking
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
} 
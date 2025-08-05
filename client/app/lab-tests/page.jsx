'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import apiService from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Filter, Calendar, Clock, DollarSign, TestTube } from 'lucide-react'
import { toast } from 'sonner'

export default function LabTestsPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [tests, setTests] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    loadCategories()
    loadTests()
  }, [currentPage, selectedCategory, sortBy])

  const loadCategories = async () => {
    try {
      const response = await apiService.getLabTestCategories()
      // Ensure categories is always an array
      const categoriesData = Array.isArray(response.data) ? response.data : []
      setCategories(categoriesData)
    } catch (error) {
      console.error('Failed to load categories:', error)
      setCategories([]) // Set empty array on error
    }
  }

  const loadTests = async () => {
    try {
      setLoading(true)
      const params = {
        page: currentPage,
        limit: 12,
        sort: sortBy,
        ...(selectedCategory && selectedCategory !== 'all' && { category: selectedCategory }),
        ...(searchQuery && { search: searchQuery })
      }
      
      const response = await apiService.getLabTests(params)
      setTests(response.data || [])
      setTotalPages(response.totalPages || 1)
    } catch (error) {
      console.error('Failed to load lab tests:', error)
      toast.error('Failed to load lab tests')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setCurrentPage(1)
    loadTests()
  }

  const handleBookTest = async (testId) => {
    if (!user) {
      toast.error('Please login to book a test')
      router.push('/login')
      return
    }

    try {
      const bookingData = {
        testId,
        scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
        notes: ''
      }

      await apiService.createBooking(bookingData)
      toast.success('Test booked successfully!')
      router.push('/bookings')
    } catch (error) {
      console.error('Failed to book test:', error)
      toast.error(error.message || 'Failed to book test')
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price)
  }

  const formatTurnaroundTime = (hours) => {
    if (hours < 24) {
      return `${hours} hours`
    }
    const days = Math.ceil(hours / 24)
    return `${days} day${days > 1 ? 's' : ''}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Lab Tests Catalog</h1>
          <p className="text-gray-600">Browse and book available laboratory tests</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search tests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10"
              />
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {Array.isArray(categories) && categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name A-Z</SelectItem>
                <SelectItem value="-name">Name Z-A</SelectItem>
                <SelectItem value="price">Price Low-High</SelectItem>
                <SelectItem value="-price">Price High-Low</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={handleSearch} className="w-full">
              <Filter className="h-4 w-4 mr-2" />
              Apply Filters
            </Button>
          </div>
        </div>

        {/* Tests Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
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
        ) : tests.length === 0 ? (
          <div className="text-center py-12">
            <TestTube className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tests found</h3>
            <p className="text-gray-600">Try adjusting your search criteria or filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.map((test) => (
              <Card key={test._id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{test.name}</CardTitle>
                      <CardDescription className="text-sm text-gray-600">
                        Code: {test.code}
                      </CardDescription>
                    </div>
                    <Badge variant="secondary">{test.category}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-4 line-clamp-3">
                    {test.description}
                  </p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <DollarSign className="h-4 w-4 mr-2" />
                      <span className="font-medium">{formatPrice(test.price)}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>Results in {formatTurnaroundTime(test.turnaroundTime)}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <TestTube className="h-4 w-4 mr-2" />
                      <span>{test.specimenType}</span>
                    </div>
                  </div>

                  {test.preparationInstructions && (
                    <div className="mb-4 p-3 bg-blue-50 rounded-md">
                      <p className="text-xs text-blue-800">
                        <strong>Preparation:</strong> {test.preparationInstructions}
                      </p>
                    </div>
                  )}

                  <Button 
                    onClick={() => handleBookTest(test._id)}
                    className="w-full"
                    disabled={!test.available}
                  >
                    {test.available ? 'Book Test' : 'Not Available'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-8">
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-4 text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 
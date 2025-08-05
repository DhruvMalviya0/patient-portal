"use client"

import { useAuth } from "@/contexts/AuthContext"
import Navigation from "@/components/Navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User, TestTube, History, Heart, Calendar, Shield, Clock } from "lucide-react"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const { user, isAuthenticated, loading } = useAuth()
  const router = useRouter()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navigation />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Heart className="h-12 w-12 text-blue-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-800">HealthLab Portal</h1>
          </div>
          <p className="text-xl text-gray-600 mb-4">
            Your trusted partner for lab testing and health monitoring
          </p>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Book appointments, view test results, and manage your health records all in one place.
            Fast, secure, and convenient healthcare at your fingertips.
          </p>
        </div>

        {/* Welcome Card for Authenticated Users */}
        {isAuthenticated && user && (
          <Card className="mb-8 bg-green-50 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center">
                <User className="h-8 w-8 text-green-600 mr-3" />
                <div>
                  <h3 className="text-lg font-semibold text-green-800">
                    Welcome back, {user.firstName} {user.lastName}!
                  </h3>
                  <p className="text-green-600">Ready to book your next lab test?</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {/* Lab Tests Card */}
          <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer group">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 p-3 bg-blue-100 rounded-full group-hover:bg-blue-200 transition-colors">
                <TestTube className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle className="text-xl">Lab Tests</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-center mb-4">
                Browse our comprehensive catalog of lab tests and book appointments online
              </p>
              <Button 
                className="w-full" 
                onClick={() => router.push('/lab-tests')}
              >
                Browse Tests
              </Button>
            </CardContent>
          </Card>

          {/* Bookings Card */}
          <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer group">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 p-3 bg-green-100 rounded-full group-hover:bg-green-200 transition-colors">
                <Calendar className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-xl">My Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-center mb-4">
                View your appointment history and download test reports
              </p>
              <Button 
                className="w-full" 
                onClick={() => router.push('/bookings')}
                disabled={!isAuthenticated}
              >
                {isAuthenticated ? "View Bookings" : "Sign In Required"}
              </Button>
            </CardContent>
          </Card>

          {/* Registration/Profile Card */}
          <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer group">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 p-3 bg-purple-100 rounded-full group-hover:bg-purple-200 transition-colors">
                <User className="h-8 w-8 text-purple-600" />
              </div>
              <CardTitle className="text-xl">
                {isAuthenticated ? "My Profile" : "Patient Registration"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-center mb-4">
                {isAuthenticated 
                  ? "Update your information and manage your account"
                  : "Create an account to start booking lab tests"
                }
              </p>
              <Button 
                className="w-full" 
                onClick={() => router.push(isAuthenticated ? '/profile' : '/register')}
              >
                {isAuthenticated ? "View Profile" : "Register Now"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="text-center">
            <CardContent className="p-6">
              <Shield className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Secure & Private</h3>
              <p className="text-gray-600">
                Your health information is protected with industry-standard security measures
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <Clock className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Quick & Easy</h3>
              <p className="text-gray-600">
                Book appointments in minutes and get results delivered to your inbox
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <Heart className="h-12 w-12 text-red-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Health First</h3>
              <p className="text-gray-600">
                Comprehensive testing options to help you stay on top of your health
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

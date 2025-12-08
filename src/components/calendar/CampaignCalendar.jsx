// src/components/CampaignCalendar.jsx
import { useState } from 'react'
import CalendarView from './CalendarView'
import CampaignRequirements from '../calendar/CampaignRequirements'

export default function CampaignCalendar({ campaigns, onCampaignClick }) {
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedCampaignId, setSelectedCampaignId] = useState(null)

  // Get campaigns for selected date
  const getCampaignsForDate = () => {
    if (!selectedDate) return []
    const dateStr = selectedDate.toISOString().split('T')[0]
    return campaigns.filter(campaign => campaign.deadline_date === dateStr)
  }

  const handleDateSelect = (date) => {
    setSelectedDate(date)
    // Clear selected campaign when date changes
    setSelectedCampaignId(null)
  }

  const handleCampaignClick = (campaignId) => {
    setSelectedCampaignId(campaignId)
    if (onCampaignClick) onCampaignClick(campaignId)
  }

  const dateCampaigns = getCampaignsForDate()

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Campaign Calendar</h2>
          <p className="text-gray-600">View deadlines and manage content requirements</p>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column: Calendar */}
        <div className="lg:col-span-1">
          <CalendarView 
            campaigns={campaigns}
            onCampaignClick={handleCampaignClick}
            onDateSelect={handleDateSelect}
          />
        </div>

        {/* Right column: Campaign Requirements */}
        <div className="lg:col-span-1">
          <div className="bg-gray-50 rounded-xl p-5 border border-gray-200 h-full">
            {/* Show selected date campaigns OR campaign requirements */}
            {selectedCampaignId ? (
              // Show Campaign Requirements for selected campaign
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">🎬 Content Requirements</h3>
                  <button
                    onClick={() => setSelectedCampaignId(null)}
                    className="text-sm text-gray-600 hover:text-gray-800"
                  >
                    ← Back to date
                  </button>
                </div>
                <CampaignRequirements
                  campaignId={selectedCampaignId}
                  campaignName={campaigns.find(c => c.id === selectedCampaignId)?.name || 'Unnamed Campaign'}
                  onBack={() => setSelectedCampaignId(null)}
                />
              </div>
            ) : selectedDate && dateCampaigns.length > 0 ? (
              // Show campaigns for selected date
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  📅 {selectedDate.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  {dateCampaigns.length} campaign{dateCampaigns.length !== 1 ? 's' : ''} due on this date
                </p>
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                  {dateCampaigns.map(campaign => (
                    <div 
                      key={campaign.id}
                      className="p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition cursor-pointer group"
                      onClick={() => handleCampaignClick(campaign.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-800 group-hover:text-blue-700">
                            {campaign.name || 'Unnamed Campaign'}
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">
                            {campaign.collaboration_type || 'No type'}
                          </p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ml-3 ${
                          campaign.status === 'approved' ? 'bg-green-100 text-green-800' :
                          campaign.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          campaign.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {campaign.status}
                        </span>
                      </div>
                      <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          Click to view requirements →
                        </span>
                        <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                          View Requirements
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : selectedDate ? (
              // No campaigns for selected date
              <div className="text-center py-12">
                <div className="text-4xl mb-3">📅</div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">
                  {selectedDate.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </h3>
                <p className="text-gray-600">No campaigns due on this date</p>
                <p className="text-sm text-gray-500 mt-1">Select a different date or create a new campaign</p>
              </div>
            ) : (
              // Default state - no date selected
              <div className="text-center py-12">
                <div className="text-4xl mb-3">📋</div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">Content Requirements</h3>
                <p className="text-gray-600">Select a date or campaign to view requirements</p>
                <p className="text-sm text-gray-500 mt-1">
                  Click on a date in the calendar, then click a campaign to see its content requirements
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
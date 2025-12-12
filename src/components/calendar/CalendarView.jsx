// src/components/CalendarView.jsx
import { useState } from 'react'

export default function CalendarView({ campaigns, onCampaignClick }) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  
  // Filter campaigns to show ONLY approved ones
  const approvedCampaigns = campaigns.filter(campaign => campaign.status === 'approved')
  
  // Get campaigns for each day (only approved ones)
  const getCampaignsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0]
    return approvedCampaigns.filter(campaign => campaign.deadline_date === dateStr)
  }

  // Get days in month
  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month + 1, 0).getDate()
  }

  // Get first day of month
  const getFirstDayOfMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month, 1).getDay()
  }

  // Navigation
  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
  }

  const today = () => {
    setCurrentMonth(new Date())
    setSelectedDate(new Date())
  }

  // Render calendar
  const renderCalendar = () => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const daysInMonth = getDaysInMonth(currentMonth)
    const firstDay = getFirstDayOfMonth(currentMonth)
    
    const days = []
    
    // Empty cells
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-28 border border-gray-200 bg-gray-50"></div>)
    }
    
    // Days of month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)
      const dateStr = date.toISOString().split('T')[0]
      const dayCampaigns = getCampaignsForDate(date)
      const isToday = date.toDateString() === new Date().toDateString()
      const isWeekend = date.getDay() === 0 || date.getDay() === 6
      const isSelected = selectedDate && selectedDate.toDateString() === date.toDateString()
      
      days.push(
        <div 
          key={day} 
          className={`h-28 p-1 border border-gray-200 ${isWeekend ? 'bg-gray-50' : 'bg-white'} ${
            isToday ? 'bg-yellow-50' : ''
          } ${isSelected ? 'ring-2 ring-blue-400 bg-blue-50' : ''}`}
          onClick={() => setSelectedDate(date)}
        >
          <div className="flex justify-between items-start">
            <span className={`text-xs font-medium ${isToday ? 'text-blue-600 font-bold' : 'text-gray-700'}`}>
              {day}
            </span>
            {dayCampaigns.length > 0 && (
              <span className="text-xs font-semibold bg-green-100 text-green-800 px-1.5 py-0.5 rounded-full">
                {dayCampaigns.length}
              </span>
            )}
          </div>
          
          {/* Show campaign names - ONLY APPROVED */}
          <div className="mt-1 space-y-0.5 max-h-16 overflow-y-auto">
            {dayCampaigns.slice(0, 3).map(campaign => (
              <div 
                key={campaign.id}
                className={`text-[10px] p-1 rounded truncate cursor-pointer hover:opacity-90 transition ${
                  campaign.status === 'completed' ? 'bg-green-100 text-green-800 border border-green-200' :
                  campaign.status === 'approved' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                  'bg-gray-100 text-gray-800 border border-gray-200'
                }`}
                onClick={(e) => {
                  e.stopPropagation()
                  if (onCampaignClick) onCampaignClick(campaign.id)
                }}
                title={`${campaign.name || 'Unnamed Campaign'} - ${campaign.status}`}
              >
                <div className="font-medium truncate">{campaign.name || 'Unnamed'}</div>
              </div>
            ))}
            {dayCampaigns.length > 3 && (
              <div className="text-[10px] text-gray-500 text-center">
                +{dayCampaigns.length - 3} more
              </div>
            )}
          </div>
        </div>
      )
    }
    
    return days
  }

  // Get selected date campaigns (only approved)
  const selectedDateCampaigns = selectedDate ? getCampaignsForDate(selectedDate) : []

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                     'July', 'August', 'September', 'October', 'November', 'December']
  
  // Count total approved campaigns with deadlines
  const approvedWithDeadlines = approvedCampaigns.filter(c => c.deadline_date).length

  return (
    <div className="bg-white rounded-xl p-4 border border-gray-200">
      {/* Calendar Header */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={prevMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            title="Previous month"
          >
            ←
          </button>
          <button
            onClick={today}
            className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Today
          </button>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            title="Next month"
          >
            →
          </button>
        </div>
      </div>

      {/* Month and year display */}
      <div className="mb-4 text-center">
        <h4 className="text-xl font-bold text-gray-800">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h4>
      </div>

      {/* Days of week */}
      <div className="grid grid-cols-7 mb-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-center text-xs font-medium text-gray-500 py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-px bg-gray-200 border border-gray-200 rounded-lg overflow-hidden">
        {renderCalendar()}
      </div>

      {/* Selected date details - ONLY APPROVED */}
      {selectedDate && selectedDateCampaigns.length > 0 && (
        <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
          <h4 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
            <span className="text-green-600">✅</span>
            {selectedDateCampaigns.length} approved campaign{selectedDateCampaigns.length !== 1 ? 's' : ''} due on {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </h4>
          <div className="space-y-2">
            {selectedDateCampaigns.map(campaign => (
              <div 
                key={campaign.id}
                className="flex items-center justify-between p-2 bg-white rounded border border-gray-200 hover:bg-gray-50 cursor-pointer"
                onClick={() => onCampaignClick && onCampaignClick(campaign.id)}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    campaign.status === 'completed' ? 'bg-green-500' :
                    campaign.status === 'approved' ? 'bg-blue-500' :
                    'bg-gray-400'
                  }`}></div>
                  <span className="text-sm font-medium">{campaign.name || 'Unnamed Campaign'}</span>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  campaign.status === 'completed' ? 'bg-green-100 text-green-800' :
                  campaign.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {campaign.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-gray-200">
        <div className="flex items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-gray-600">Approved</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-gray-600">Completed</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="text-[10px] text-gray-500">✅</div>
            <span className="text-gray-500">Showing approved only</span>
          </div>
        </div>
      </div>
    </div>
  )
}
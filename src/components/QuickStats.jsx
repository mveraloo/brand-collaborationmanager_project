// src/components/Dashboard/QuickStats.jsx
export default function QuickStats({ stats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Total Campaigns Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-blue-100 rounded-xl">
            <span className="text-2xl">📊</span>
          </div>
          <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            Total
          </span>
        </div>
        <h3 className="text-3xl font-bold text-gray-800 mb-2">{stats.total}</h3>
        <p className="text-gray-600">Total Campaigns</p>
        <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-br from-blue-500 to-blue-600 rounded-full"
            style={{ width: '100%' }}
          ></div>
        </div>
      </div>

      {/* Pending Campaigns Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-yellow-100 rounded-xl">
            <span className="text-2xl">⏳</span>
          </div>
          <span className="text-sm font-medium text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full">
            Pending
          </span>
        </div>
        <h3 className="text-3xl font-bold text-gray-800 mb-2">{stats.pending}</h3>
        <p className="text-gray-600">Awaiting Approval</p>
        <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-full"
            style={{ width: `${(stats.pending / Math.max(stats.total, 1)) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* This Week Deadlines Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-purple-100 rounded-xl">
            <span className="text-2xl">📅</span>
          </div>
          <span className="text-sm font-medium text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
            This Week
          </span>
        </div>
        <h3 className="text-3xl font-bold text-gray-800 mb-2">{stats.thisWeek}</h3>
        <p className="text-gray-600">Deadlines This Week</p>
        <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-br from-purple-500 to-purple-600 rounded-full"
            style={{ width: `${Math.min((stats.thisWeek / Math.max(stats.total, 1)) * 100, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Overdue Campaigns Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-red-100 rounded-xl">
            <span className="text-2xl">🚨</span>
          </div>
          <span className="text-sm font-medium text-red-600 bg-red-50 px-3 py-1 rounded-full">
            Overdue
          </span>
        </div>
        <h3 className="text-3xl font-bold text-gray-800 mb-2">{stats.overdue}</h3>
        <p className="text-gray-600">Past Deadline</p>
        <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-br from-red-500 to-red-600 rounded-full"
            style={{ width: `${Math.min((stats.overdue / Math.max(stats.total, 1)) * 100, 100)}%` }}
          ></div>
        </div>
      </div>
    </div>
  )
}
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Search, UserPlus } from 'lucide-react';
import { apiService } from '../lib/apiService';
import { useSocket } from '../hooks/useSocket';
import { useAuth } from '../contexts/AuthContext';

const AddFriend = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notifyFriendRequestSent } = useSocket(user?._id);
  
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSearch = async () => {
    if (!query.trim()) {
      setError('Please enter a search query');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await apiService.social.searchUsers(query);
      setResults(response.data.data || []);
      if (response.data.data.length === 0) {
        setError('No users found');
      }
    } catch (err: any) {
      console.error('Error searching users:', err);
      setError(err.response?.data?.message || 'Failed to search users');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFriend = async (friendId: string, friendData: any) => {
    setSending(friendId);
    setError('');
    try {
      const response = await apiService.social.sendFriendRequest(friendId);
      setSuccess(`Friend request sent to ${friendData.name}!`);
      
      // Emit socket event for real-time notification
      if (user) {
        notifyFriendRequestSent(friendId, {
          _id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar
        });
      }
      
      // Remove from results
      setResults(results.filter(r => r._id !== friendId));
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to send request';
      setError(errorMsg);
    } finally {
      setSending(null);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <div className="max-w-2xl mx-auto p-4 md:max-w-[var(--content-default)] md:px-6 lg:px-8 md:py-8">
        <div className="contents md:block md:bg-card md:border md:border-border md:rounded-[20px] md:p-6 lg:p-8 md:shadow-sm">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => navigate('/app/social')}
              aria-label="Back to Social"
              className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center md:hover:bg-muted/80 md:transition-colors md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold text-foreground">Add Friend</h1>
          </div>

          {/* Search */}
          <div className="flex gap-2 md:max-w-none">
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setError('');
              }}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search by name, email or phone..."
              className="flex-1 px-4 py-3 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              aria-label="Search users"
              className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center disabled:opacity-50 md:w-auto md:px-5 md:gap-2 md:hover:bg-primary/90 md:transition-colors md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
            >
              <Search className="w-5 h-5" />
              <span className="hidden md:inline text-sm font-semibold">Search</span>
            </button>
          </div>
        </motion.div>

        {/* Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-xl bg-red-500/10 text-red-600 text-sm"
          >
            {error}
          </motion.div>
        )}
        
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-xl bg-green-500/10 text-green-600 text-sm"
          >
            {success}
          </motion.div>
        )}

        {/* Results */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : results.length > 0 ? (
          <div className="space-y-3 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
            {results.map((user, index) => (
              <motion.div
                key={user._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="nf-card flex items-center justify-between md:gap-3"
              >
                <div className="flex items-center gap-3 md:min-w-0">
                  {user.avatar ? (
                    <img 
                      src={user.avatar} 
                      alt={user.name}
                      className="w-12 h-12 rounded-xl object-cover md:shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center md:shrink-0">
                      <UserPlus className="w-6 h-6 text-primary" />
                    </div>
                  )}
                  <div className="md:min-w-0">
                    <p className="font-semibold text-foreground md:truncate">{user.name}</p>
                    <p className="text-sm text-muted-foreground md:truncate">{user.email}</p>
                    {user.phone && <p className="text-xs text-muted-foreground">{user.phone}</p>}
                  </div>
                </div>
                <button
                  onClick={() => handleAddFriend(user._id, user)}
                  disabled={sending === user._id}
                  className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold disabled:opacity-50 transition-opacity md:shrink-0 md:hover:bg-primary/90 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                >
                  {sending === user._id ? 'Sending...' : 'Add'}
                </button>
              </motion.div>
            ))}
          </div>
        ) : query && !loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No users found matching your search</p>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="hidden md:flex w-14 h-14 mx-auto mb-3 rounded-2xl bg-primary/10 text-primary items-center justify-center">
              <Search className="w-6 h-6" />
            </div>
            <p className="text-muted-foreground">Search for friends by name, email or phone</p>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};

export default AddFriend;

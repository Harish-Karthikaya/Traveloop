import { useState, useEffect } from 'react';
import { Search, Heart, MessageSquare, Share2, PlusCircle, TrendingUp, Users, Hash, Loader2, MapPin, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fetchCommunityPosts, createCommunityPost, togglePostLike, fetchTrips } from '../../lib/db';
import { communityPosts as mockPostsData } from '../../data/mockData';

function Avatar({ name, size = 'md' }) {
  const sz = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-orange-500', 'bg-red-500', 'bg-indigo-500', 'bg-pink-500'];
  const color = name ? colors[name.charCodeAt(0) % colors.length] : 'bg-slate-400';
  return (
    <div className={`${sz} ${color} rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0 shadow-sm`}>
      {name?.charAt(0) || '?'}
    </div>
  );
}

function PostCard({ post, currentUserId }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(post.likes_count || 0);
  const [likeLoading, setLikeLoading] = useState(false);

  const handleLike = async () => {
    if (post.isMock) {
      alert("This is an example post. Seed sample data in your Profile to make it real!");
      return;
    }
    if (!currentUserId || likeLoading) return;
    setLikeLoading(true);
    try {
      const isLiked = await togglePostLike(post.id, currentUserId);
      setLiked(isLiked);
      setLikes((l) => isLiked ? l + 1 : l - 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLikeLoading(false);
    }
  };

  const userName = post.profiles ? `${post.profiles.first_name || ''} ${post.profiles.last_name || ''}`.trim() : (post.user?.name || 'Traveller');

  return (
    <div className="card p-4 hover:shadow-card-hover transition-all duration-300 group">
      <div className="flex gap-3">
        <Avatar name={userName} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-slate-900 dark:text-white text-sm truncate">{userName}</span>
                {(post.profiles?.city || post.user?.city) && (
                  <span className="text-slate-400 text-xs hidden sm:inline">from {post.profiles?.city || post.user?.city}</span>
                )}
                {post.isMock && <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-[10px] uppercase font-bold tracking-tighter">Sample</span>}
              </div>
            </div>
            <span className="text-[10px] text-slate-400 flex-shrink-0 uppercase font-medium">
              {post.created_at ? new Date(post.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : post.date}
            </span>
          </div>
          {post.trip_name && (
            <div className="flex items-center gap-1 text-primary-600 dark:text-primary-400 font-bold text-[11px] mt-0.5">
              <MapPin className="w-3 h-3" /> {post.trip_name}
            </div>
          )}
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{post.description}</p>

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {post.tags.map((tag) => (
                <span key={tag} className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-md font-medium border border-slate-200/50 dark:border-slate-700/50 hover:bg-primary-50 dark:hover:bg-primary-900/20 cursor-default transition-colors">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-5 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/50">
            <button
              onClick={handleLike}
              disabled={likeLoading}
              className={`flex items-center gap-1.5 text-xs font-bold transition-all ${
                liked ? 'text-red-500 scale-110' : 'text-slate-400 hover:text-red-400'
              }`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} /> {likes}
            </button>
            <button className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-primary-500 transition-colors">
              <MessageSquare className="w-4 h-4" /> {post.comments_count || post.comments || 0}
            </button>
            <button className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-primary-500 transition-colors ml-auto opacity-0 group-hover:opacity-100">
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const trendingTags = ['bali', 'europe', 'budget', 'backpacking', 'beach', 'luxury', 'india', 'roadtrip', 'solo-travel', 'photography'];

export default function CommunityPage() {
  const { session } = useApp();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [myTrips, setMyTrips] = useState([]);
  const [newPost, setNewPost] = useState({ description: '', trip_id: '', tags: '' });
  const [posting, setPosting] = useState(false);
  const [isMockData, setIsMockData] = useState(false);

  const loadFallbackData = () => {
    setIsMockData(true);
    setPosts(mockPostsData.map(p => ({ 
      ...p, 
      likes_count: p.likes, 
      comments_count: p.comments,
      isMock: true 
    })));
  };

  useEffect(() => {
    fetchCommunityPosts()
      .then(data => {
        if (!data || data.length === 0) {
          loadFallbackData();
        } else {
          setIsMockData(false);
          setPosts(data);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch posts, loading fallback:', err);
        loadFallbackData();
      })
      .finally(() => setLoading(false));

    if (session?.user?.id) {
      fetchTrips(session.user.id).then(setMyTrips).catch(console.error);
    }
  }, [session]);

  const handleShare = async () => {
    if (!session?.user?.id || !newPost.description) return;
    setPosting(true);
    try {
      const selectedTrip = myTrips.find(t => t.id === newPost.trip_id);
      const post = await createCommunityPost(session.user.id, {
        description: newPost.description,
        trip_id: newPost.trip_id || null,
        trip_name: selectedTrip ? selectedTrip.title : null,
        tags: newPost.tags.split(',').map(t => t.trim()).filter(Boolean),
      });
      if (isMockData) {
        setPosts([post]);
        setIsMockData(false);
      } else {
        setPosts(prev => [post, ...prev]);
      }
      setShowShareModal(false);
      setNewPost({ description: '', trip_id: '', tags: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setPosting(false);
    }
  };

  const filtered = posts.filter(
    (p) =>
      (p.trip_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.profiles?.first_name || p.user?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.tags && p.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase())))
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Community {isMockData && <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-[10px] ml-2">EXAMPLE MODE</span>}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Share your travel experiences and get inspired by others
          </p>
        </div>
        <button onClick={() => setShowShareModal(true)} className="btn-primary">
          <PlusCircle className="w-4 h-4" /> Share Experience
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search community posts..."
              className="input-field pl-9"
            />
          </div>

          <div className="card p-4 bg-gradient-to-r from-primary-50/50 to-emerald-50/50 dark:from-primary-900/10 dark:to-emerald-900/10 border-primary-100/50 dark:border-primary-800/30 relative overflow-hidden group">
            <Sparkles className="absolute -right-2 -top-2 w-12 h-12 text-primary-200/50 dark:text-primary-800/20 group-hover:rotate-12 transition-transform" />
            <p className="font-bold text-slate-800 dark:text-white text-sm">Have a great trip to share? ✈️</p>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">Help others plan their adventures by sharing your experience</p>
            <button onClick={() => setShowShareModal(true)} className="mt-3 btn-primary text-[11px] px-3 py-1.5 shadow-sm">Post an Experience</button>
          </div>

          <div className="space-y-3">
            {loading ? (
              <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>
            ) : (
              <>
                {filtered.map((post) => <PostCard key={post.id} post={post} currentUserId={session?.user?.id} />)}
                {!filtered.length && (
                  <div className="card p-12 text-center bg-slate-50 dark:bg-slate-800/30 border-dashed border-2">
                    <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-400 text-sm">No posts found matching your search.</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 className="section-title">Trending Tags</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {trendingTags.map((tag) => (
                <button 
                  key={tag} 
                  onClick={() => setSearch(tag)}
                  className="text-[11px] px-3 py-1.5 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-primary-400 hover:text-primary-600 transition-all font-medium"
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          <div className="card p-4">
            <h2 className="section-title mb-4">Community Stats</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Active Members', value: '1,248', icon: Users },
                { label: 'Total Posts', value: posts.length > 0 ? posts.length : '...', icon: Hash },
                { label: 'Destinations', value: '42', icon: MapPin },
                { label: 'Travel Tips', value: '890', icon: Sparkles },
              ].map((s) => (
                <div key={s.label} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center border border-slate-100 dark:border-slate-700/50">
                  <p className="text-base font-bold text-slate-900 dark:text-white leading-none mb-1">{s.value}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="card p-6 w-full max-w-md mx-4 space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white">Share Your Experience</h3>
              <button onClick={() => setShowShareModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label-text mb-1.5 block">Link a Trip (Optional)</label>
                <select 
                  value={newPost.trip_id} 
                  onChange={(e) => setNewPost(p => ({ ...p, trip_id: e.target.value }))}
                  className="input-field"
                >
                  <option value="">No specific trip</option>
                  {myTrips.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
              </div>
              <div>
                <label className="label-text mb-1.5 block">Your Experience</label>
                <textarea 
                  value={newPost.description} 
                  onChange={(e) => setNewPost(p => ({ ...p, description: e.target.value }))}
                  placeholder="Where did you go? What did you discover?" 
                  rows={4} 
                  className="input-field resize-none"
                />
              </div>
              <div>
                <label className="label-text mb-1.5 block">Tags (comma separated)</label>
                <input 
                  type="text" 
                  value={newPost.tags} 
                  onChange={(e) => setNewPost(p => ({ ...p, tags: e.target.value }))}
                  placeholder="e.g. bali, adventure, food" 
                  className="input-field" 
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <button onClick={() => setShowShareModal(false)} className="btn-secondary px-6">Cancel</button>
              <button 
                onClick={handleShare} 
                disabled={posting || !newPost.description}
                className="btn-primary px-6"
              >
                {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
                Post Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

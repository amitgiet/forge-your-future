import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, ArrowRight, BookOpen, Target, Zap } from 'lucide-react';
import { apiService } from '../lib/apiService';
import BottomNav from '../components/BottomNav';

const SUBJECTS = [
  { id: 'physics', name: 'Physics', color: 'bg-blue-500' },
  { id: 'chemistry', name: 'Chemistry', color: 'bg-green-500' },
  { id: 'biology', name: 'Biology', color: 'bg-red-500' }
];

const POPULAR_TOPICS = {
  physics: ['Thermodynamics', 'Electrostatics', 'Optics', 'Modern Physics', 'Mechanics'],
  chemistry: ['Organic Chemistry', 'Chemical Bonding', 'Equilibrium', 'Electrochemistry', 'Coordination'],
  biology: ['Cell Biology', 'Genetics', 'Evolution', 'Ecology', 'Human Physiology']
};

const StartPractice = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [availability, setAvailability] = useState<{
    available: boolean;
    mappedLineCount: number;
  } | null>(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  useEffect(() => {
    const subjectParam = String(searchParams.get('subject') || '').toLowerCase().trim();
    const topicParam = String(searchParams.get('topic') || '').trim();

    if (subjectParam && SUBJECTS.some((s) => s.id === subjectParam)) {
      setSelectedSubject(subjectParam);
    }

    if (topicParam) {
      setCustomTopic(topicParam);
      setSelectedTopic('');
    }
  }, [searchParams]);

  useEffect(() => {
    const topic = (customTopic || selectedTopic || '').trim();
    if (!selectedSubject || !topic) {
      setAvailability(null);
      return;
    }

    const timer = setTimeout(async () => {
      setCheckingAvailability(true);
      try {
        const response = await apiService.neuronz.getTopicAvailability(selectedSubject, topic);
        const data = response.data?.data;
        setAvailability({
          available: Boolean(data?.available),
          mappedLineCount: Number(data?.mappedLineCount || 0)
        });
      } catch (error) {
        setAvailability(null);
      } finally {
        setCheckingAvailability(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [selectedSubject, selectedTopic, customTopic]);

  const handleStart = async () => {
    const topic = customTopic || selectedTopic;
    
    if (!selectedSubject || !topic) {
      alert('Please select subject and topic');
      return;
    }

    if (availability && !availability.available) {
      alert('No mapped NCERT lines/questions yet for this topic. Please ask admin/content team to map it first.');
      return;
    }

    setLoading(true);
    try {
      // Track this subject+topic in NeuronZ system
      // This will create UserLine entries for all NCERT lines matching the topic
      const response = await apiService.neuronz.trackBySubjectAndTopic(selectedSubject, topic);

      if (response.data.success) {
        // Auto-start first due revision line after tracking
        navigate('/app/revision?autoStart=1');
      }
    } catch (error: any) {
      const backendMessage = error.response?.data?.error || error.response?.data?.message;
      alert(
        backendMessage ||
        'No mapped NCERT lines/questions yet for this topic. Please ask admin/content team to map it first.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <div className="max-w-2xl mx-auto p-4 md:max-w-[var(--content-default)] md:px-6 lg:px-8">
        <div className="contents md:block md:max-w-2xl md:mx-auto lg:max-w-none lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 lg:col-span-12 lg:mb-0"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Start Topic Revision</h1>
              <p className="text-sm text-muted-foreground">Track a topic and revise mapped NCERT lines</p>
            </div>
          </div>
        </motion.div>

        {/* How it Works */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="nf-card mb-6 lg:col-span-5 lg:col-start-1 lg:mb-0"
        >
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            How NeuronZ Works
          </h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>- Track one topic and start from Level 1 with mapped lines</p>
            <p>- Correct answers unlock next levels (L2-L3-L4-L5-L6-L7)</p>
            <p>- Intervals: 24h to 3d to 5d to 7d to 10d to 15d to 30d</p>
            <p>- System brings questions back when revision is due</p>
          </div>
        </motion.div>

        <div className="contents lg:block lg:col-span-7 lg:col-start-6">
        {/* Subject Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <h3 className="font-semibold text-foreground mb-3">Select Subject</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {SUBJECTS.map((subject) => (
              <motion.button
                key={subject.id}
                onClick={() => {
                  setSelectedSubject(subject.id);
                  setSelectedTopic('');
                  setCustomTopic('');
                }}
                className={`nf-card p-4 text-left transition-all ${
                  selectedSubject === subject.id
                    ? 'border-primary bg-primary/10'
                    : 'hover:border-primary/50'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className={`w-10 h-10 rounded-xl ${subject.color} flex items-center justify-center mb-2`}>
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <p className="font-semibold text-foreground">{subject.name}</p>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Topic Selection */}
        {selectedSubject && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h3 className="font-semibold text-foreground mb-3">Select Topic</h3>
            <div className="space-y-2 mb-4 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
              {POPULAR_TOPICS[selectedSubject as keyof typeof POPULAR_TOPICS].map((topic) => (
                <motion.button
                  key={topic}
                  onClick={() => {
                    setSelectedTopic(topic);
                    setCustomTopic('');
                  }}
                  className={`w-full nf-card p-3 text-left transition-all ${
                    selectedTopic === topic
                      ? 'border-primary bg-primary/10'
                      : 'hover:border-primary/50'
                  }`}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">{topic}</span>
                    {selectedTopic === topic && (
                      <Target className="w-4 h-4 text-primary" />
                    )}
                  </div>
                </motion.button>
              ))}
            </div>

            <div className="nf-card">
              <label className="block text-sm font-medium text-foreground mb-2">
                Or enter custom topic
              </label>
              <input
                type="text"
                value={customTopic}
                onChange={(e) => {
                  setCustomTopic(e.target.value);
                  setSelectedTopic('');
                }}
                placeholder="e.g., Photoelectric Effect"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </motion.div>
        )}

        {/* Start Button */}
        {selectedSubject && (selectedTopic || customTopic) && (
          <>
            <div className={`mb-3 text-xs rounded-lg px-3 py-2 ${
              checkingAvailability
                ? 'bg-muted text-muted-foreground'
                : availability?.available
                  ? 'bg-success/15 text-success'
                  : availability
                    ? 'bg-warning/15 text-warning'
                    : 'bg-muted text-muted-foreground'
            }`}>
              {checkingAvailability
                ? 'Checking topic mapping...'
                : availability?.available
                  ? `Mapped content found (${availability.mappedLineCount} lines). You can start revision.`
                  : availability
                    ? 'No mapped NCERT lines/questions found for this topic yet.'
                    : 'Select topic to check mapped content.'}
            </div>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleStart}
            disabled={loading || checkingAvailability || (availability !== null && !availability.available)}
            className="nf-btn-primary w-full flex items-center justify-center gap-2 md:w-auto md:px-8 md:mx-auto md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
          >
            {loading ? (
              <>Starting Topic Revision...</>
            ) : (
              <>
                Start Topic Revision
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </motion.button>
          </>
        )}
        </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default StartPractice;

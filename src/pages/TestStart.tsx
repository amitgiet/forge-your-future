import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../lib/apiService';
import { ArrowLeft, Clock, FileText, CheckCircle, AlertTriangle } from 'lucide-react';

const TestStart = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  
  const [test, setTest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [startingTest, setStartingTest] = useState(false);

  useEffect(() => {
    const loadTestDetails = async () => {
      if (!testId) {
        navigate('/app/tests');
        return;
      }
      try {
        const res = await apiService.tests.getTestById(testId);
        setTest(res.data.data);
      } catch (error) {
        console.error('Failed to load test details:', error);
        alert('Could not load test details. Please try again.');
        navigate('/app/tests');
      } finally {
        setLoading(false);
      }
    };
    loadTestDetails();
  }, [testId, navigate]);

  const handleBeginTest = async () => {
    if (!testId) return;
    setStartingTest(true);
    try {
      const res = await apiService.tests.startTest(testId);
      const attemptId = res.data.data.attemptId;
      navigate(`/app/test/session/${attemptId}`);
    } catch (error: any) {
      console.error('Failed to start test:', error);
      alert(error.response?.data?.message || 'Failed to start the test session.');
      setStartingTest(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!test) {
    return null; // Or a more specific error component
  }

  return (
    <div className="min-h-screen bg-background md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <div className="nf-safe-area p-4 max-w-lg mx-auto md:max-w-[var(--content-wide)] md:px-6 md:py-8 lg:px-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-6"
        >
          <button
            onClick={() => navigate('/app/tests')}
            className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0 md:hover:bg-muted/80 md:transition-colors md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-foreground md:text-2xl">Test Instructions</h1>
            <p className="text-sm text-muted-foreground truncate">{test.title}</p>
          </div>
        </motion.div>
        
        <div className="contents lg:grid lg:grid-cols-12 lg:gap-x-6 lg:gap-y-0 lg:items-start lg:grid-rows-[auto_auto_1fr]">
        <div
          aria-hidden="true"
          className="hidden lg:block lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 lg:h-full lg:bg-card lg:rounded-[20px] lg:border lg:shadow-sm lg:pointer-events-none"
        />

        {/* Details Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="nf-card p-6 mb-6 lg:mb-0 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:z-10 lg:bg-transparent lg:border-0 lg:shadow-none lg:hover:shadow-none lg:hover:translate-y-0"
        >
          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Duration</p>
                <p className="font-bold text-foreground">{test.config.duration} mins</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Questions</p>
                <p className="font-bold text-foreground">{test.config.totalQuestions}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Instructions List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="md:bg-card md:rounded-[20px] md:border md:p-5 md:shadow-sm lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:row-span-3 lg:p-6"
        >
          <h2 className="text-lg font-semibold text-foreground mb-4">Please read the following instructions carefully:</h2>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
              <p className="text-muted-foreground">The timer will start as soon as you click the "Begin Test" button.</p>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
              <p className="text-muted-foreground">For each correct answer, you will be awarded <span className="font-semibold text-foreground">4 marks</span>.</p>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
              <p className="text-muted-foreground">For each incorrect answer, <span className="font-semibold text-foreground">1 mark</span> will be deducted.</p>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
              <p className="text-muted-foreground">There is no negative marking for unattempted questions.</p>
            </li>
            <li className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-muted-foreground">Do not close the window or refresh the page during the test.</p>
            </li>
          </ul>
        </motion.div>

        {/* Start Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 lg:mt-0 lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:z-10 lg:px-6 lg:pb-6 lg:pt-4 lg:border-t lg:border-border"
        >
          <button
            onClick={handleBeginTest}
            disabled={startingTest}
            className="w-full py-4 nf-gradient rounded-xl text-white font-bold text-base shadow-card disabled:opacity-70 md:w-auto md:min-w-[220px] md:px-6 md:mx-auto md:block md:bg-[#2563EB] md:hover:bg-[#1D4ED8] md:text-white md:shadow-md md:transition-colors md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring md:disabled:bg-muted md:disabled:text-muted-foreground"
          >
            {startingTest ? 'Starting...' : 'Begin Test'}
          </button>
        </motion.div>
        </div>

      </div>
    </div>
  );
};

export default TestStart;

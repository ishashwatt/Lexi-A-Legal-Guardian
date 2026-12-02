'use client';

import { useState, useEffect } from 'react';
import { getRecentDocuments, getAllDocuments, getRecentDrafts, getAllDrafts } from '../../lib/dashboardService';
import { auth } from '../../lib/firebase';
import { useLanguage } from '../../context/LanguageContext';
import DocumentCard from './DocumentCard';

export default function RecentDocuments({ onUpdate }) {
  const { t } = useLanguage();
  const [allAnalyses, setAllAnalyses] = useState([]);
  const [allDrafts, setAllDrafts] = useState([]);
  const [showAllAnalyses, setShowAllAnalyses] = useState(false);
  const [showAllDrafts, setShowAllDrafts] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterRisk, setFilterRisk] = useState('all');

  // ✅ LOAD ALL DOCUMENTS (NO LIMIT)
  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const user = auth?.currentUser;
      if (user) {
        console.log('📥 Loading ALL documents for user:', user.uid);
        
        // ✅ FETCH ALL DOCUMENTS (NO LIMIT)
        const [analyses, drafts] = await Promise.all([
          getAllDocuments(user.uid),
          getAllDrafts(user.uid)
        ]);
        
        console.log(`📊 Fetched ${analyses.length} analyses + ${drafts.length} drafts`);
        
        // Sort by date (most recent first)
        analyses.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
        drafts.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
        
        setAllAnalyses(analyses);
        setAllDrafts(drafts);
        
        console.log('✅ All documents loaded');
      }
    } catch (error) {
      console.error('❌ Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    await loadDocuments();
    if (onUpdate) onUpdate();
  };

  // ✅ APPLY FILTERS
  const filterDocuments = (docs) => {
    return docs.filter(doc => {
      const matchesSearch = doc.fileName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRisk = filterRisk === 'all' || doc.riskLevel === filterRisk;
      return matchesSearch && matchesRisk;
    });
  };

  // ✅ GET FILTERED & SLICED DOCUMENTS
  const filteredAnalyses = filterDocuments(allAnalyses);
  const filteredDrafts = filterDocuments(allDrafts);

  // ✅ SHOW FIRST 5 OR ALL
  const displayedAnalyses = showAllAnalyses ? filteredAnalyses : filteredAnalyses.slice(0, 5);
  const displayedDrafts = showAllDrafts ? filteredDrafts : filteredDrafts.slice(0, 5);

  const hasMoreAnalyses = filteredAnalyses.length > 5;
  const hasMoreDrafts = filteredDrafts.length > 5;

  const shouldShowAnalyses = (filterType === 'all' || filterType === 'analysis') && filteredAnalyses.length > 0;
  const shouldShowDrafts = (filterType === 'all' || filterType === 'draft') && filteredDrafts.length > 0;

  return (
    <div className="bg-[#F2E2C9]/70 border border-[#045A38]/12 rounded-3xl p-5 sm:p-8 mb-8">
      
      {/* ✅ HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-5">
        <h2
          className="text-2xl sm:text-3xl text-[#045A38]"
          style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
        >
          {t('dashboard.documents.title') || 'All Documents'}
        </h2>
        <div className="text-[#045A38]/70 text-xs font-bold uppercase tracking-[0.16em]">
          {allAnalyses.length + allDrafts.length} Total Documents
        </div>
      </div>

      {/* ✅ FILTERS */}
      {(allAnalyses.length > 0 || allDrafts.length > 0) && (
        <div className="flex flex-col gap-3 mb-6">
          
          {/* Search */}
          <div className="w-full">
            <div className="relative">
              <svg 
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#045A38]/50 pointer-events-none" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
                />
              </svg>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('common.buttons.search') || 'Search documents...'}
                className="w-full pl-10 pr-4 py-2.5 bg-[#F9EBD7] border border-[#045A38]/15 rounded-2xl text-[#045A38] placeholder-[#045A38]/40 focus:outline-none focus:border-[#E34222] transition-all text-sm"
              />
            </div>
          </div>

          {/* Filter Row */}
          <div className="flex flex-col sm:flex-row gap-3">
            
            {/* Type Filter */}
            <div className="w-full sm:w-auto sm:flex-1">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F9EBD7] border border-[#045A38]/15 rounded-2xl text-[#045A38] focus:outline-none focus:border-[#E34222] transition-all cursor-pointer text-sm"
              >
                <option value="all">All Types</option>
                <option value="analysis">Analyses Only</option>
                <option value="draft">Drafts Only</option>
              </select>
            </div>

            {/* Risk Filter */}
            {(filterType === 'all' || filterType === 'analysis') && (
              <div className="w-full sm:w-auto sm:flex-1">
                <select
                  value={filterRisk}
                  onChange={(e) => setFilterRisk(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F9EBD7] border border-[#045A38]/15 rounded-2xl text-[#045A38] focus:outline-none focus:border-[#E34222] transition-all cursor-pointer text-sm"
                >
                  <option value="all">
                    {t('common.buttons.filter') || 'All Risk Levels'}
                  </option>
                  <option value="high">
                    {t('dashboard.documents.riskLevel.high') || 'High Risk'}
                  </option>
                  <option value="medium">
                    {t('dashboard.documents.riskLevel.medium') || 'Medium Risk'}
                  </option>
                  <option value="low">
                    {t('dashboard.documents.riskLevel.low') || 'Low Risk'}
                  </option>
                </select>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ✅ LOADING STATE */}
      {loading ? (
        <div className="flex items-center justify-center py-10">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-9 w-9 border-2 border-[#045A38]/20 border-t-[#045A38]" />
            <p className="text-[#045A38]/65 text-sm">Loading documents...</p>
          </div>
        </div>
      ) : (allAnalyses.length === 0 && allDrafts.length === 0) ? (
        <div className="text-center py-12 px-4 rounded-3xl bg-[#F2E2C9]/55 border border-[#045A38]/12">
          <p
            className="text-2xl text-[#045A38] mb-2"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
          >
            No saved documents yet
          </p>
          <p className="text-[#045A38]/70 text-sm mb-6">
            Analyze a contract or draft a new agreement to see it here.
          </p>
        </div>
      ) : (filteredAnalyses.length === 0 && filteredDrafts.length === 0) ? (
        <div className="text-center py-10 px-4 rounded-3xl bg-[#F2E2C9]/55 border border-[#045A38]/12">
          <p className="text-[#045A38] font-semibold text-base mb-1">
            No documents match your filters
          </p>
          <p className="text-[#045A38]/65 text-xs sm:text-sm">
            Try adjusting your search or filters.
          </p>
        </div>
      ) : (
        // ✅ DOCUMENTS LIST
        <div className="space-y-6 sm:space-y-8">
          
          {/* ===== ANALYSES SECTION ===== */}
          {shouldShowAnalyses && (
            <div>
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#045A38]/12">
                <h3 className="text-[#045A38] font-semibold text-sm sm:text-base">
                  Analyzed Documents
                </h3>
                <span className="text-[#045A38]/65 text-xs font-semibold">
                  {displayedAnalyses.length} of {filteredAnalyses.length}
                </span>
              </div>

              {/* Analyses Cards */}
              <div className="space-y-3 sm:space-y-4">
                {displayedAnalyses.map((doc, index) => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    index={index}
                    onDelete={handleDelete}
                  />
                ))}
              </div>

              {/* ✅ LOAD MORE BUTTON FOR ANALYSES */}
              {hasMoreAnalyses && !showAllAnalyses && (
                <div className="text-center mt-4">
                  <button
                    onClick={() => setShowAllAnalyses(true)}
                    className="px-6 py-2.5 bg-[#045A38] hover:bg-[#E34222] text-[#F9EBD7] text-xs font-semibold rounded-full transition-colors inline-flex items-center gap-2 mx-auto"
                  >
                    Load More ({filteredAnalyses.length - 5} more)
                  </button>
                </div>
              )}

              {/* ✅ SHOW LESS BUTTON FOR ANALYSES */}
              {showAllAnalyses && hasMoreAnalyses && (
                <div className="text-center mt-4">
                  <button
                    onClick={() => setShowAllAnalyses(false)}
                    className="text-[#045A38]/75 hover:text-[#E34222] text-xs font-semibold transition-colors"
                  >
                    Show Less ↑
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ===== DRAFTS SECTION ===== */}
          {shouldShowDrafts && (
            <div>
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#045A38]/12">
                <h3 className="text-[#045A38] font-semibold text-sm sm:text-base">
                  Drafted Documents
                </h3>
                <span className="text-[#045A38]/65 text-xs font-semibold">
                  {displayedDrafts.length} of {filteredDrafts.length}
                </span>
              </div>

              {/* Drafts Cards */}
              <div className="space-y-3 sm:space-y-4">
                {displayedDrafts.map((doc, index) => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    index={index}
                    onDelete={handleDelete}
                  />
                ))}
              </div>

              {/* ✅ LOAD MORE BUTTON FOR DRAFTS */}
              {hasMoreDrafts && !showAllDrafts && (
                <div className="text-center mt-4">
                  <button
                    onClick={() => setShowAllDrafts(true)}
                    className="px-6 py-2.5 bg-[#045A38] hover:bg-[#E34222] text-[#F9EBD7] text-xs font-semibold rounded-full transition-colors inline-flex items-center gap-2 mx-auto"
                  >
                    Load More ({filteredDrafts.length - 5} more)
                  </button>
                </div>
              )}

              {/* ✅ SHOW LESS BUTTON FOR DRAFTS */}
              {showAllDrafts && hasMoreDrafts && (
                <div className="text-center mt-4">
                  <button
                    onClick={() => setShowAllDrafts(false)}
                    className="text-[#045A38]/75 hover:text-[#E34222] text-xs font-semibold transition-colors"
                  >
                    Show Less ↑
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
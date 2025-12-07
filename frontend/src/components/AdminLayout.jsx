import React, { useState, useEffect, createContext, useCallback } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FiHome, 
  FiUsers, 
  FiMessageSquare, 
  FiPackage, 
  FiLogOut, 
  FiMenu, 
  FiX,
  FiSearch
} from 'react-icons/fi';
import styles from './AdminLayout.module.css';

export const AdminSearchContext = createContext({ globalSearch: '', setGlobalSearch: () => {} });

const AdminLayout = ({ children }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  
  const suggestions = [
    { text: 'Dashboard', path: '/admin/dashboard' },
    { text: 'Users', path: '/admin/users' },
    { text: 'Complaints', path: '/admin/complaints' },
    { text: 'Lost & Found', path: '/admin/lost-and-found' },
    { text: 'Messages', path: '/admin/messages' },
  ];
  
  const navItems = [
    { to: "/admin/dashboard", icon: <FiHome />, label: "Dashboard" },
    { to: "/admin/users", icon: <FiUsers />, label: "Users" },
    { to: "/admin/messages", icon: <FiMessageSquare />, label: "Messages" },
    { to: "/admin/lost-and-found", icon: <FiPackage />, label: "Lost & Found" },
  ];

  // Handle window resize for mobile detection
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location, isMobile]);

  const filteredSuggestions = useCallback(() => 
    globalSearch 
      ? suggestions.filter(suggestion => 
          suggestion.text.toLowerCase().includes(globalSearch.toLowerCase())
        )
      : suggestions,
    [globalSearch]
  );

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getPageTitle = () => {
    const currentNav = navItems.find(item => location.pathname.startsWith(item.to));
    return currentNav ? currentNav.label : 'Dashboard';
  };

  const handleSuggestionClick = useCallback((path) => {
    navigate(path);
    setGlobalSearch('');
    setShowSuggestions(false);
  }, [navigate]);

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter' && globalSearch.trim()) {
      const matchedSuggestion = filteredSuggestions().find(s => 
        s.text.toLowerCase() === globalSearch.toLowerCase()
      );
      if (matchedSuggestion) {
        handleSuggestionClick(matchedSuggestion.path);
      } else {
        navigate(`/admin/search?q=${encodeURIComponent(globalSearch)}`);
        setShowSuggestions(false);
      }
    }
  };

  return (
    <AdminSearchContext.Provider value={{ globalSearch, setGlobalSearch }}>
      <div className={styles.adminContainer}>
        <header className={styles.professionalHeader}>
          <div className={styles.headerContainer}>
            <div className={styles.brandContainer}>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className={styles.mobileMenuButton}
                aria-label="Toggle menu"
              >
                {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
              </button>
              <div className={styles.brand} onClick={() => navigate('/admin/dashboard')} style={{ cursor: 'pointer' }}>
                <div className={styles.logo}>RX</div>
                <div className={styles.brandText}>
                  <h1>ResolveX</h1>
                </div>
              </div>
            </div>

            <div className={styles.searchContainer}>
              <div className={styles.searchWrapper}>
                <input
                  type="text"
                  placeholder="Search dashboard, users, complaints..."
                  className={styles.searchInput}
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  onFocus={() => setShowSuggestions(true)}
                  onKeyPress={handleSearchKeyPress}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                />
                {globalSearch && (
                  <button 
                    className={styles.clearButton}
                    onClick={(e) => {
                      e.stopPropagation();
                      setGlobalSearch('');
                    }}
                    aria-label="Clear search"
                  >
                    <FiX />
                  </button>
                )}
                
                {showSuggestions && filteredSuggestions().length > 0 && (
                  <div 
                    className={styles.suggestionsDropdown}
                    onMouseDown={(e) => e.preventDefault()}
                  >
                    {filteredSuggestions().map((suggestion, index) => (
                      <div
                        key={index}
                        className={styles.suggestionItem}
                        onClick={() => handleSuggestionClick(suggestion.path)}
                      >
                        <span>{suggestion.text}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className={styles.userMenu}>
              <div className={styles.userInfo}>
                <div className={styles.userInitials}>
                  {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'AD'}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className={styles.mainContent}>
          <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
            <nav className={styles.sidebarNav}>
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`${styles.navItem} ${isActive(item.to) ? styles.active : ''}`}
                  onClick={() => isMobile && setSidebarOpen(false)}
                >
                  <span className={styles.navIcon}>{item.icon}</span>
                  <span className={styles.navLabel}>{item.label}</span>
                </Link>
              ))}
            </nav>

            <div className={styles.sidebarFooter}>
              <button
                onClick={handleLogout}
                className={styles.logoutButton}
              >
                <FiLogOut className={styles.logoutIcon} />
                <span>Logout</span>
              </button>
            </div>
          </aside>

          <main className={styles.contentArea}>
            <div className={styles.pageHeader}>
              <h2 className={styles.pageTitle}>{getPageTitle()}</h2>
              <p className={styles.currentDate}>
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
            
            <div className={styles.contentWrapper}>
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </AdminSearchContext.Provider>
  );
};

export default AdminLayout;
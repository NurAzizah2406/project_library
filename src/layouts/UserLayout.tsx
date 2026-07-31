import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { logout } from '@/store/authSlice';
import {
  Search,
  ShoppingCart,
  User,
  LogOut,
  Facebook,
  Instagram,
  Linkedin,
} from 'lucide-react';
import { useState } from 'react';

// Using a custom SVG/icon for the asterisk-like logo shown in Figma
const BookyLogo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-primary">
    <path d="M12 2L12 22M2 12L22 12M4.92893 4.92893L19.0711 19.0711M4.92893 19.0711L19.0711 4.92893" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>
);

export default function UserLayout() {
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-neutral-900">
      {/* Top Navbar */}
      <header className="w-full bg-white border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <BookLogo />
            <span className="text-2xl font-bold font-sans">Booky</span>
          </Link>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl hidden md:block">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
              <input 
                type="text" 
                placeholder="Search book" 
                className="w-full pl-12 pr-4 py-2.5 rounded-full border border-neutral-300 focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm outline-none"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-6 flex-shrink-0">
            {/* Cart Icon */}
            <Link to="/cart" className="relative text-neutral-800 hover:text-primary transition-colors">
              <ShoppingCart strokeWidth={2.5} className="w-6 h-6" />
              {/* Dummy badge for UI purposes */}
              <span className="absolute -top-1 -right-2 bg-accent-red text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border border-white">
                1
              </span>
            </Link>

            {/* Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-3 hover:bg-neutral-50 p-1.5 rounded-full transition-colors"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden border border-neutral-200">
                  <img 
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=1C65DA&color=fff`} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="font-semibold text-sm hidden sm:block">{user?.name}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-500 hidden sm:block">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-neutral-200 py-2 z-50">
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-neutral-50 transition-colors">
                      <User className="w-4 h-4" /> Profile
                    </Link>
                    <Link to="/my-loans" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-neutral-50 transition-colors">
                      <BookOpenIcon className="w-4 h-4" /> My Loans
                    </Link>
                    <div className="h-px bg-neutral-200 my-2"></div>
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-accent-red hover:bg-neutral-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full bg-background">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="w-full py-16 border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center text-center">
          <Link href="/" className="flex items-center gap-2 text-2xl font-bold mb-4">
            <BookLogo />
            <span>Booky</span>
          </Link>
          
          <p className="text-neutral-600 font-medium mb-12 max-w-2xl text-sm">
            Discover inspiring stories & timeless knowledge, ready to borrow anytime. Explore online or visit our nearest library branch.
          </p>
          
          <h4 className="text-sm font-bold text-neutral-900 mb-4">Follow on Social Media</h4>
          <div className="flex items-center gap-4">
            <a href="#" className="w-10 h-10 flex items-center justify-center rounded-full border border-neutral-200 text-neutral-700 hover:bg-neutral-100 hover:text-primary transition-colors">
              <Facebook size={18} />
            </a>
            <a href="#" className="w-10 h-10 flex items-center justify-center rounded-full border border-neutral-200 text-neutral-700 hover:bg-neutral-100 hover:text-primary transition-colors">
              <Instagram size={18} />
            </a>
            <a href="#" className="w-10 h-10 flex items-center justify-center rounded-full border border-neutral-200 text-neutral-700 hover:bg-neutral-100 hover:text-primary transition-colors">
              <Linkedin size={18} />
            </a>
            <a href="#" className="w-10 h-10 flex items-center justify-center rounded-full border border-neutral-200 text-neutral-700 hover:bg-neutral-100 hover:text-primary transition-colors font-bold text-sm">
              tik
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Temporary icon to satisfy imports, if BookOpen is needed in the dropdown
function BookOpenIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
    </svg>
  );
}

function BookLogo() {
  return <BookyLogo />;
}

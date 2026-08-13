import { Link } from 'react-router-dom';
import { APP_NAME } from '../../constants';
import { LOGO_PATHS, LOGO_SIZES } from '../../constants/logos';

interface LogoProps {
  variant?: 'default' | 'white' | 'compact';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  linkTo?: string;
  className?: string;
}

const Logo = ({ 
  variant = 'default', 
  size = 'md', 
  showText = true,
  linkTo = '/',
  className = ''
}: LogoProps) => {
  const config = LOGO_SIZES[size];

  const LogoContent = () => (
    <div className={`flex items-center space-x-2 ${className}`}>
      {/* Logo Image or Fallback */}
      <div className="flex items-center">
        {variant === 'default' && (
          <>
            <img
              src={LOGO_PATHS.SVG}
              alt={`${APP_NAME} Logo`}
              className={`w-auto ${config.height} object-contain`}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            <div
              className={`${config.container} ${LOGO_PATHS.FALLBACK_GRADIENT} rounded-lg items-center justify-center text-white font-semibold ${config.text}`}
              style={{ display: 'none' }}
            >
              {LOGO_PATHS.FALLBACK_TEXT}
            </div>
          </>
        )}
        
        {variant === 'white' && (
          <>
            <img
              src={LOGO_PATHS.WHITE}
              alt={`${APP_NAME} White Logo`}
              className={`w-auto ${config.height} object-contain`}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            <div 
              className={`${config.container} bg-white/20 rounded-lg items-center justify-center text-white font-semibold ${config.text}`}
              style={{ display: 'none' }}
            >
              {LOGO_PATHS.FALLBACK_TEXT}
            </div>
          </>
        )}

        {variant === 'compact' && (
          <>
            <div className={`${config.container} ${LOGO_PATHS.FALLBACK_GRADIENT} rounded-lg flex items-center justify-center`}>
              <span className={`text-white font-semibold ${config.text}`}>{LOGO_PATHS.FALLBACK_TEXT}</span>
            </div>
          </>
        )}
      </div>
      
      {/* App Name */}
      {showText && (
        <span className={`font-semibold text-slate-800 font-display ${config.text} ${variant === 'white' ? 'text-white' : ''}`}>
          {APP_NAME}
        </span>
      )}
    </div>
  );

  return linkTo ? (
    <Link to={linkTo} className="flex items-center">
      <LogoContent />
    </Link>
  ) : (
    <LogoContent />
  );
};

export default Logo;
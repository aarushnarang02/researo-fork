import { useEffect } from 'react';

interface GoogleAdSenseProps {
  /**
   * Your Google AdSense client ID (e.g., "ca-pub-XXXXXXXXXXXXXXXX")
   */
  client: string;
  /**
   * Ad slot ID from your AdSense account
   */
  slot: string;
  /**
   * Ad format - 'auto', 'rectangle', 'vertical', 'horizontal'
   */
  format?: string;
  /**
   * Whether the ad should be responsive
   */
  responsive?: boolean;
  /**
   * Custom styling for the ad container
   */
  style?: React.CSSProperties;
  /**
   * Custom className for the ad container
   */
  className?: string;
}

const GoogleAdSense: React.FC<GoogleAdSenseProps> = ({
  client,
  slot,
  format = 'auto',
  responsive = true,
  style = {},
  className = ''
}) => {
  useEffect(() => {
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error('AdSense error:', error);
    }
  }, []);

  return (
    <div className={className} style={style}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', ...style }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? 'true' : 'false'}
      ></ins>
    </div>
  );
};

export default GoogleAdSense;

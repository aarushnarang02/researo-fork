# Google AdSense Setup Guide

This guide explains how to integrate Google AdSense into your Researo platform to generate revenue through advertisements.

## Prerequisites

1. A Google AdSense account (sign up at https://www.google.com/adsense)
2. Your website must be approved by Google AdSense
3. Your AdSense publisher ID and ad unit IDs

## Setup Instructions

### Step 1: Get Your AdSense Publisher ID

1. Log in to your [Google AdSense account](https://www.google.com/adsense)
2. Go to **Account** → **Settings**
3. Copy your **Publisher ID** (it looks like `ca-pub-XXXXXXXXXXXXXXXX`)

### Step 2: Create Ad Units

1. In your AdSense dashboard, go to **Ads** → **By ad unit**
2. Click **+ New ad unit**
3. Choose **Display ads**
4. Configure your ad:
   - Name: "Researo Sidebar Ad"
   - Ad size: Responsive (recommended)
   - Ad type: Display ads
5. Click **Create**
6. Copy the **Ad slot ID** (it's a 10-digit number)

### Step 3: Update the Code

#### Update index.html

Replace the placeholder in `frontend2/index.html`:

```html
<!-- Replace this: -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"

<!-- With your actual publisher ID: -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890123456"
```

#### Update ModernRightSidebar.tsx

Open `frontend2/src/components/modern/ModernRightSidebar.tsx` and update the GoogleAdSense component:

```tsx
<GoogleAdSense
  client="ca-pub-1234567890123456"  // Your actual publisher ID
  slot="9876543210"                   // Your actual ad slot ID
  format="auto"
  responsive={true}
  style={{ minHeight: '250px' }}
/>
```

## Ad Placement

The ad is currently placed in the right sidebar, replacing the "Your Impact This Week" section. This placement is ideal for:

- High visibility without being intrusive
- Consistent presence across dashboard pages
- Responsive design that adapts to different screen sizes

## Additional Ad Placements (Optional)

You can add more ads in other locations. Here are some recommended spots:

### 1. Between Feed Posts

Add the GoogleAdSense component in your feed components after every 5-10 posts.

### 2. Bottom of Articles/Discussions

Add an ad at the end of long-form content.

### 3. Project Listings

Add a horizontal ad between project listings.

## Best Practices

1. **Don't Overload**: Google recommends a maximum of 3 ads per page
2. **Responsive Design**: Always use responsive ads for better mobile experience
3. **Content Policy**: Ensure your content complies with [AdSense Program Policies](https://support.google.com/adsense/answer/48182)
4. **Performance**: Monitor your ad performance in the AdSense dashboard
5. **User Experience**: Place ads where they don't disrupt the user experience

## Testing

Before going live:

1. Test in development mode to ensure ads load correctly
2. Check responsive behavior on different screen sizes
3. Verify ads don't break your layout
4. Use AdSense's ad preview tool to test different ad formats

## Revenue Tracking

- Log in to your AdSense dashboard to view earnings
- Track metrics like:
  - Impressions
  - Clicks
  - Click-through rate (CTR)
  - Revenue per 1000 impressions (RPM)
  - Estimated earnings

## Troubleshooting

### Ads Not Showing

1. **New Account**: If your AdSense account is new, it may take 24-48 hours for ads to start showing
2. **Verification**: Ensure your website is verified in AdSense
3. **Code Issues**: Check browser console for any JavaScript errors
4. **Ad Blockers**: Disable ad blockers while testing
5. **Invalid Traffic**: Google may limit ads if it detects invalid traffic

### Blank Ad Space

If you see blank space where ads should be:

1. Check that your publisher ID and slot ID are correct
2. Ensure the AdSense script is loaded in index.html
3. Check if your site is approved by AdSense
4. Wait 24-48 hours after adding the code

## Support

- [AdSense Help Center](https://support.google.com/adsense)
- [AdSense Community Forum](https://support.google.com/adsense/community)
- [AdSense Policies](https://support.google.com/adsense/answer/48182)

## Important Notes

⚠️ **Policy Compliance**: Make sure your website content complies with Google's policies:
- No prohibited content (adult, violent, hateful content, etc.)
- No misleading content
- No copyright violations
- Proper privacy policy and user consent for cookies (required in EU/UK)

⚠️ **Click Fraud**: Never click your own ads or encourage users to click ads. This can result in account suspension.

⚠️ **Revenue Sharing**: If you're building this platform for multiple users/institutions, establish clear revenue-sharing policies.

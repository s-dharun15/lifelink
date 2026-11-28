export type Locale = "en" | "ta";

export const dictionaries = {
  en: {
    brand: "LifeLink",
    tagline: "Connecting People. Empowering Communities.",
    nav: {
      home: "Home",
      help: "Find Assistance",
      volunteers: "Volunteers",
      bloodDonors: "Blood Donors",
      organizations: "Organizations",
      login: "Sign In",
      register: "Get Started",
    },
    hero: {
      badge: "Verified Community Coordination Platform",
      title: "Together, we can make a real difference.",
      subtitle:
        "Connect with verified volunteers, voluntary blood donors, and trusted NGOs across your district—transparently and safely.",
      ctaPrimary: "Request Assistance",
      ctaSecondary: "Become a Volunteer",
      disclaimer:
        "LifeLink coordinates community support and is not a replacement for emergency medical services (108/112) or licensed blood banks.",
    },
    actions: {
      getHelpTitle: "Get Help",
      getHelpDesc: "Submit a verified assistance request for food, transport, care, or relief.",
      volunteerTitle: "Volunteer",
      volunteerDesc: "Offer your time and verified skills to nearby requests matching your radius.",
      orgTitle: "Organizations",
      orgDesc: "Register your NGO to publish opportunities and coordinate community impact.",
    },
    stats: {
      requestsCompleted: "Requests Fulfilled",
      activeVolunteers: "Active Volunteers",
      verifiedOrgs: "Verified NGOs",
      districtsCovered: "Districts Active",
    },
  },
  ta: {
    brand: "லைஃப்லிங்க் (LifeLink)",
    tagline: "மக்களை இணைப்போம். சமூகத்தை வலுப்படுத்துவோம்.",
    nav: {
      home: "முகப்பு",
      help: "உதவி தேடுங்கள்",
      volunteers: "தன்னார்வலர்கள்",
      bloodDonors: "ரத்த தானம்",
      organizations: "நிறுவனங்கள்",
      login: "உள்நுழைக",
      register: "தொடங்குங்கள்",
    },
    hero: {
      badge: "சரிபார்க்கப்பட்ட சமூக ஒருங்கிணைப்பு தளம்",
      title: "ஒன்றிணைந்து, சமூகத்தில் உண்மையான மாற்றத்தை உருவாக்குவோம்.",
      subtitle:
        "உங்கள் மாவட்டத்தில் உள்ள தன்னார்வலர்கள், ரத்த தானம் செய்வோர் மற்றும் அங்கீகரிக்கப்பட்ட தொண்டு நிறுவனங்களுடன் பாதுகாப்பாக இணையுங்கள்.",
      ctaPrimary: "உதவி கோருங்கள்",
      ctaSecondary: "தன்னார்வலராக இணையுங்கள்",
      disclaimer:
        "LifeLink ஒரு சமூக ஒருங்கிணைப்பு தளம் மட்டுமே; இது அவசர மருத்துவ சேவைகளுக்கு (108/112) மாற்றானது அல்ல.",
    },
    actions: {
      getHelpTitle: "உதவி பெறுங்கள்",
      getHelpDesc: "உணவு, போக்குவரத்து, முதியோர் பராமரிப்பு போன்ற உதவிகளுக்கு விண்ணப்பிக்கவும்.",
      volunteerTitle: "தன்னார்வலர்",
      volunteerDesc: "உங்கள் திறமை மற்றும் நேரத்தை அருகிலுள்ள சமூகப் பணிகளுக்கு வழங்குங்கள்.",
      orgTitle: "தொண்டு நிறுவனங்கள்",
      orgDesc: "உங்கள் நிறுவனத்தைப் பதிவு செய்து சமூக நலத் திட்டங்களை ஒருங்கிணைக்கவும்.",
    },
    stats: {
      requestsCompleted: "நிறைவேற்றப்பட்ட உதவிகள்",
      activeVolunteers: "தன்னார்வலர்கள்",
      verifiedOrgs: "அங்கீகரிக்கப்பட்ட நிறுவனங்கள்",
      districtsCovered: "மாவட்டங்கள்",
    },
  },
} as const;

import { EnhancedUserProfileForm } from "./components/EnhancedUserProfileForm";
import { UserProfile } from "./types";

export default function UserProfileSetup() {
  const handleSubmit = (profile: UserProfile) => {
    // Handle profile submission
    console.log("Profile submitted:", profile);
  };

  return (
    <EnhancedUserProfileForm
      onSubmit={handleSubmit}
    />
  );
}
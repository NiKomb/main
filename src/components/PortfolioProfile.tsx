import { site } from '../data/site';
import { ProfileAvatar } from '../effects/profile-avatar/ProfileAvatar';
import { ContactButtons } from './ContactButtons';

export function PortfolioProfile() {
  const { name, role, practice } = site.profile;

  return (
    <div className="portfolio-profile">
      <ProfileAvatar />
      <header className="portfolio-profile-section">
        <h2 className="portfolio-profile-name">{name}</h2>
        <p>
          {role}{' '}
          <span className="portfolio-profile-practice">{practice}</span>
        </p>
      </header>
      <ContactButtons />
    </div>
  );
}

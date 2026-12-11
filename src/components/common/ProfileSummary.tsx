import type { Account } from '../../data/authApi'

const birthdateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' })

export default function ProfileSummary({ account }: { account: Account }) {
  if (!account.birthdate && !account.location && !account.farm_name && !account.farm_address && !account.preferred_language && account.house_count == null && account.cage_count == null) return null

  return (
    <dl className="profile-summary">
      {account.birthdate && (
        <div><dt>Birthdate</dt><dd>{birthdateFormat.format(new Date(account.birthdate + 'T00:00:00Z'))}</dd></div>
      )}
      {account.location && <div><dt>Home address</dt><dd>{account.location}</dd></div>}
      {account.farm_name && <div><dt>Farm name</dt><dd className="profile-farm-name">{account.farm_name}</dd></div>}
      {account.farm_address && <div><dt>Farm address</dt><dd>{account.farm_address}</dd></div>}
      {account.house_count != null && <div><dt>Poultry houses</dt><dd>{account.house_count}</dd></div>}
      {account.cage_count != null && <div><dt>Cages</dt><dd>{account.cage_count}</dd></div>}
      {account.preferred_language && <div><dt>Preferred language</dt><dd>{account.preferred_language}</dd></div>}
    </dl>
  )
}

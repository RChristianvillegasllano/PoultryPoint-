import type { Account } from '../../data/authApi'

const birthdateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' })

export default function ProfileSummary({ account }: { account: Account }) {
  if (!account.birthdate && !account.location && !account.farm_name) return null

  return (
    <dl className="profile-summary">
      {account.birthdate && (
        <div><dt>Birthdate</dt><dd>{birthdateFormat.format(new Date(account.birthdate + 'T00:00:00Z'))}</dd></div>
      )}
      {account.location && <div><dt>Location</dt><dd>{account.location}</dd></div>}
      {account.farm_name && <div><dt>Farm name</dt><dd className="profile-farm-name">{account.farm_name}</dd></div>}
    </dl>
  )
}

import { t } from '../../data/language'
import type { Account } from '../../data/authApi'

export default function ProfileSummary({ account }: { account: Account }) {
  const housingCount = account.house_count ?? account.cage_count
  if (!account.farm_name && !account.farm_address && !account.preferred_language && housingCount == null) return null

  return (
    <dl className="profile-summary">
      {account.farm_name && <div><dt>{t("Farm name")}</dt><dd className="profile-farm-name">{account.farm_name}</dd></div>}
      {account.farm_address && <div><dt>{t("Farm address")}</dt><dd>{account.farm_address}</dd></div>}
      {housingCount != null && <div><dt>{t("Houses / cages")}</dt><dd>{housingCount}</dd></div>}
      {account.preferred_language && <div><dt>{t("Preferred language")}</dt><dd>{account.preferred_language}</dd></div>}
    </dl>
  )
}

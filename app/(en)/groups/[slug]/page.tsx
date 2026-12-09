import GroupServer, { groupMetadata } from "@/components/groups/GroupServer";

// Edits from the dashboard show up within a minute
export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return groupMetadata((await params).slug, "en");
}

export default async function Page({ params }: Props) {
  return <GroupServer slug={(await params).slug} />;
}

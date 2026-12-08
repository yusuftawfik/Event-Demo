import MessageBanner from "../components/MessageBanner";
import PageHeader from "../components/PageHeader";

/** Shown when the site is opened without a team QR code (not in Figma, built in the same style). */
export default function ScanQrPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-[402px] bg-white px-[25px] pt-[37px] pb-10">
      <PageHeader title="Welcome" />
      <div className="mt-[72px]">
        <MessageBanner>Please scan your team&rsquo;s QR code to join the game.</MessageBanner>
      </div>
    </main>
  );
}

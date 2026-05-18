import SsdiSidebar from "./SsdiSidebar";
import Header from "./Header";
import PanelLayout from "./PanelLayout";

export default function SsdiLayout() {
  return (
    <PanelLayout
      brand="SSDI Admin"
      sidebar={<SsdiSidebar />}
      header={<Header />}
    />
  );
}

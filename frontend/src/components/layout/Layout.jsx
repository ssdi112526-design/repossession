import Sidebar from "./Sidebar";
import RepoPanelHeader from "./RepoPanelHeader";
import PanelLayout from "./PanelLayout";

export default function Layout() {
  return (
    <PanelLayout
      brand="Repo CRM"
      sidebar={<Sidebar />}
      header={<RepoPanelHeader />}
    />
  );
}

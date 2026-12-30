import { useState } from "react";
import { commonStyles } from "../../config/theme";
import Schedule from "./schedule/Schedule";
import Groups from "./groups/Groups";
import Grades from "./grades/Grades";

type Tab = "Schedule" | "Grades" | "Groups";

export default function ContentArea() {
  const [activeSection, setActiveSection] = useState<Tab>("Schedule");

  const renderSection = () => {
    switch (activeSection) {
      case "Schedule":
        return <Schedule />;
      case "Grades":
        return <Grades />;
      case "Groups":
        return <Groups />;
      default:
        return <Schedule />;
    }
  };

  return (
    <div
      style={{
        minHeight: "calc(100vh - 120px)",
        background: commonStyles.white,
        padding: "30px",
      }}
    >
      {renderSection()}
    </div>
  );
}
import React from "react";
import "../styles/CardSection.css";
import CardRelatorio from "../components/cardrelatorio";
import Subheader from "../components/subheader";
import CardTeste from "../components/cardteste";

const DashboardTR: React.FC = () => {
  return (
    <div className="dashboard">
      <Subheader />
      <CardRelatorio />
      <CardTeste />
    </div>
  );
};

export default DashboardTR;

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./Login";
import Settings from "./settings/Settings"; 
import Dashboard from "./dashboard"; 
import Governorate from "./settings/Governorate";
import Judiciary from "./settings/Judiciary.jsx";
import Cities from "./settings/Cities.jsx";
import Circles from "./settings/Circles.jsx"; 
import GovernorateSecretary from "./settings/GovernorateSecretary.jsx"; 
import CirclesPresident from "./settings/CirclesPresident.jsx"; 
import Delegate from "./settings/Delegate.jsx"; 
import Wire from "./settings/Wire.jsx"; 
import Specialty from "./settings/Specialty.jsx"; 
import Rank from "./settings/Rank.jsx";
import NewFile from "./NewFile";
import Section1 from "./sections/Section1.jsx"; 
import Section2 from "./sections/Section2.jsx";
import Section3 from "./sections/Section3.jsx"; 
import Section4 from "./sections/Section4.jsx";
import Section5 from "./sections/Section5.jsx"; 
import Section6 from "./sections/Section6.jsx";
import Section7 from "./sections/Section7.jsx";
import Section8 from "./sections/Section8.jsx"; 
import MembersTable from "./tables/MembersTable.jsx"; 
import EditRankWire from "./EditRankWire.jsx"; 
import VeteranCard from "./VeteranCard.jsx"; 
import ViewData from "./ViewData.jsx";
import DeadMembersTable from "./tables/DeadMembersTable.jsx"; 
import ResignationMembersTable from "./tables/ResignationMembersTable.jsx"; 
import FiredMembersTable from "./tables/FiredMembersTable.jsx"; 
import NewAdmin from "./NewAdmin.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/settings" element={<Settings />} /> 
        <Route path="/dashboard" element={<Dashboard />} /> 
        <Route path="/governorate" element={<Governorate />} /> 
        <Route path="/Judiciary" element={<Judiciary />} />
        <Route path="/cities" element={<Cities />} /> 
        <Route path="/Circles" element={<Circles />} />
        <Route path="/GovernorateSecretary" element={<GovernorateSecretary />} />   
        <Route path="/CirclesPresident" element={<CirclesPresident />} />
        <Route path="/Delegate" element={<Delegate />} />
        <Route path="/Wire" element={<Wire />} />
        <Route path="/Specialty" element={<Specialty />} /> 
        <Route path="/Rank" element={<Rank />} />
        <Route path="/newfile" element={<NewFile />} /> 
        <Route path="/section1" element={<Section1 />} />
        <Route path="/section2" element={<Section2 />} />
        <Route path="/section3" element={<Section3 /> } /> 
        <Route path="/section4" element={<Section4 />} /> 
        <Route path="/section5" element={<Section5 />} /> 
        <Route path="/section6" element={<Section6 />} /> 
        <Route path="/section7" element={<Section7 />} /> 
        <Route path="/section8" element={<Section8 />} />
        <Route path="/MembersTable" element={<MembersTable />} /> 
        <Route path="/newfile/:id" element={<NewFile />} />  
        
<Route path="/viewdata/:id" element={<ViewData />} />

        <Route path="/edit-rank-wire/:id" element={<EditRankWire />} /> 
      
      <Route path="/VeteranCard/:id" element={<VeteranCard />} />  
      <Route path="/DeadMembersTable" element={<DeadMembersTable />} /> 
      <Route path="/ResignationMembersTable" element={<ResignationMembersTable />} /> 
      <Route path="/FiredMembersTable" element={<FiredMembersTable />} />   
      <Route path="/NewAdmin" element={<NewAdmin />} />



        
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;

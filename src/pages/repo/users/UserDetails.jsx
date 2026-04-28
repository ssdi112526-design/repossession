import { useParams } from "react-router-dom";
import "../../../styles/users.css";

export default function UserDetails() {
  const { id } = useParams();

  return (
    <div className="page">
      <h2>User Details</h2>
      <p><b>User ID:</b> {id}</p>
      <p>User details API integration next step me connect karenge.</p>
    </div>
  );
}
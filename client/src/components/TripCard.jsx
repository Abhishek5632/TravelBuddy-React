import { useState } from "react";

function TripCard({ city, days, budget }) {
  const [liked, setLiked] = useState(false);


  return (
    <div>
      <h3>{city}</h3>
      <p>{days} din ka trip · ₹{budget}</p>
    </div>
  );
}

export default TripCard;
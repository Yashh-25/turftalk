// client/src/components/GroupsList.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

// The custom CSS import is no longer needed for this component
// import './GroupsList.css'; 

const GroupsList = () => {
  const [groups, setGroups] = useState([]);

  const fetchGroups = () => {
    axios.get('http://localhost:5000/groups/')
      .then(response => {
        setGroups(response.data);
      })
      .catch((error) => console.log(error));
  }

  useEffect(() => {
    fetchGroups();
  }, []);

  return (
    <div>
      <h3>Existing Groups</h3>
      {groups.map(group => (
        // The Link component no longer wraps the entire card
        <div key={group._id} className="card mb-3">
            <div className="card-header">
                {/* The Link now only wraps the group name */}
                <h5>
                  <Link to={`/group/${group._id}`}>{group.name}</Link>
                </h5>
            </div>
            <div className="card-body">
                <h6>Members:</h6>
                <ul>
                    {group.users.map(user => <li key={user._id}>{user.name}</li>)}
                    {group.users.length === 0 && <p>No users in this group yet.</p>}
                </ul>
            </div>
        </div>
      ))}
    </div>
  );
}

export default GroupsList;
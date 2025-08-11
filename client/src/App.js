// client/src/App.js
import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import axios from 'axios';

import GroupsList from './components/GroupsList';
import CreateGroup from './components/CreateGroup';
import GroupChat from './components/GroupChat';
import Booking from './components/Booking';
import AIChat from './components/AIChat';

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  // Automatically find and set the user "You" as the logged-in user
  useEffect(() => {
      axios.get('http://localhost:5000/users/')
          .then(res => {
              const defaultUser = res.data.find(user => user.name === "You");
              if (defaultUser) {
                  setCurrentUser(defaultUser);
              }
          })
          .catch(err => console.log(err));
  }, []);
  
  return (
    <Router>
      <div className="container">
        <nav className="navbar navbar-expand-lg navbar-light bg-light">
          <Link to="/" className="navbar-brand">WebTalk</Link>
          <div className="collpase navbar-collapse">
            <ul className="navbar-nav mr-auto">
              <li className="navbar-item">
                <Link to="/" className="nav-link">Groups</Link>
              </li>
              <li className="navbar-item">
                <Link to="/create" className="nav-link">Create Group</Link>
              </li>
            </ul>
          </div>
        </nav>
        <br />
        {currentUser && <p>You are chatting as: <strong>{currentUser.name}</strong></p>}
        <Routes>
          <Route path="/" element={<GroupsList />} />
          <Route path="/create" element={<CreateGroup />} />
          <Route path="/group/:groupId" element={<GroupChat currentUser={currentUser} />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/ai-chat" element={<AIChat />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
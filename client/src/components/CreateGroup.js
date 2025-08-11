// src/components/CreateGroup.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateGroup = () => {
  const [name, setName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [allUsers, setAllUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`http://localhost:5000/users/`)
      .then(response => {
        setAllUsers(response.data);
      })
      .catch(error => console.log('API Error:', error));
  }, []);

  useEffect(() => {
    const availableUsers = allUsers.filter(user =>
      !selectedUsers.some(selected => selected._id === user._id) &&
      (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredUsers(availableUsers);
  }, [searchTerm, allUsers, selectedUsers]);

  const addUser = (user) => {
    setSelectedUsers([...selectedUsers, user]);
  };

  const removeUser = (userToRemove) => {
    setSelectedUsers(selectedUsers.filter(user => user._id !== userToRemove._id));
  };

  const onSubmit = (e) => {
    e.preventDefault();

    if (!name) {
      setMessage('Group name is required.');
      return;
    }

    const group = {
      name: name,
      users: selectedUsers.map(user => user._id)
    };

    axios.post('http://localhost:5000/groups/add', group)
      .then(res => {
        console.log(res.data);
        navigate('/');
      })
      .catch(err => {
        console.error(err);
        setMessage('Error creating group.');
      });
  };

  return (
    <div>
      <h3>Create New Group</h3>
      {message && <div className="alert alert-danger">{message}</div>}
      <form onSubmit={onSubmit}>
        <div className="form-group mb-3">
          <label><b>Group Name:</b></label>
          <input type="text"
            required
            className="form-control"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label><b>Members to Add:</b></label>
          {selectedUsers.length > 0 ? (
            <ul className="list-group">
              {selectedUsers.map(user => (
                <li key={user._id} className="list-group-item d-flex justify-content-between align-items-center">
                  {user.name}
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => removeUser(user)}>Remove</button>
                </li>
              ))}
            </ul>
          ) : (
            <p>No members added yet.</p>
          )}
        </div>

        <div className="form-group mb-3">
          <label><b>Search Available Users:</b></label>
          <input type="text"
            className="form-control"
            placeholder="Search from the list below..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        <label><b>Available Users:</b></label>
        <ul className="list-group mb-3" style={{ maxHeight: '200px', overflowY: 'auto' }}>
          {filteredUsers.length > 0 ? filteredUsers.map(user => (
            <li key={user._id} className="list-group-item d-flex justify-content-between align-items-center">
              {user.name}
              <button type="button" className="btn btn-sm btn-success" onClick={() => addUser(user)}>Add</button>
            </li>
          )) : (
            <li className="list-group-item">No users found.</li>
          )}
        </ul>

        <div className="form-group mt-3">
          <input type="submit" value="Create Group" className="btn btn-primary" />
        </div>
      </form>
    </div>
  );
}

export default CreateGroup;
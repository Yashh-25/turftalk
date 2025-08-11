// src/components/UserSearch.js
import React, { useState } from 'react';
import axios from 'axios';

const UserSearch = ({ groupId, onUserAdded }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [users, setUsers] = useState([]);
    const [message, setMessage] = useState('');

    const handleSearch = (e) => {
        const term = e.target.value;
        setSearchTerm(term);
        if (term.length > 1) {
            axios.get(`http://localhost:5000/users?search=${term}`)
                .then(response => setUsers(response.data))
                .catch(error => console.log(error));
        } else {
            setUsers([]);
        }
    };

    const addUserToGroup = (userId, userName) => {
        axios.post('http://localhost:5000/groups/adduser', { groupId, userId })
            .then(res => {
                setMessage(`${userName} added!`);
                onUserAdded();
                setUsers([]);
                setSearchTerm('');
                setTimeout(() => setMessage(''), 2000);
            })
            .catch(err => {
                setMessage(err.response.data);
                setTimeout(() => setMessage(''), 2000);
            });
    };

    return (
        <div className="mt-3">
            <input
                type="text"
                className="form-control"
                placeholder="Search users to add..."
                value={searchTerm}
                onChange={handleSearch}
            />
            {message && <div className="alert alert-info mt-2">{message}</div>}
            <ul className="list-group">
                {users.map(user => (
                    <li key={user._id} className="list-group-item d-flex justify-content-between align-items-center">
                        {user.name}
                        <button className="btn btn-sm btn-success" onClick={() => addUserToGroup(user._id, user.name)}>Add</button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default UserSearch;
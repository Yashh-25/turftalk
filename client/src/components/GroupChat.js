// client/src/components/GroupChat.js
import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import io from 'socket.io-client';
import axios from 'axios';
import './GroupChat.css';
import { Modal, Button } from 'react-bootstrap';

const socket = io.connect("http://localhost:5000");

// --- Reusable User Search Component for the Modal ---
const AddMemberSearch = ({ groupId, currentMembers, onUserAdded }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [allUsers, setAllUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    
    // Fetch all users once
    useEffect(() => {
        axios.get(`http://localhost:5000/users/`)
            .then(response => setAllUsers(response.data))
            .catch(error => console.log(error));
    }, []);

    // Filter users based on search term and if they are already members
    useEffect(() => {
        const currentMemberIds = currentMembers.map(m => m._id);
        const availableUsers = allUsers.filter(user =>
            !currentMemberIds.includes(user._id) &&
            user.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredUsers(availableUsers);
    }, [searchTerm, allUsers, currentMembers]);

    const addUserToGroup = (user) => {
        axios.post('http://localhost:5000/groups/adduser', { groupId, userId: user._id })
            .then(res => {
                alert(`${user.name} added to the group!`);
                onUserAdded();
            });
    };

    return (
        <div>
            <input
                type="text"
                className="form-control"
                placeholder="Search available users..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
            />
            <ul className="list-group mt-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {filteredUsers.map(user => (
                    <li key={user._id} className="list-group-item d-flex justify-content-between">
                        {user.name}
                        <button className="btn btn-sm btn-success" onClick={() => addUserToGroup(user)}>Add</button>
                    </li>
                ))}
            </ul>
        </div>
    );
};


const GroupChat = ({ currentUser }) => {
    const { groupId } = useParams();
    const [messages, setMessages] = useState([]);
    const [currentMessage, setCurrentMessage] = useState("");
    const [groupInfo, setGroupInfo] = useState({ users: [] }); // Store group info, including members
    const [showAddMemberModal, setShowAddMemberModal] = useState(false);
    const messagesEndRef = useRef(null);

    const fetchGroupInfo = () => {
        axios.get(`http://localhost:5000/groups/${groupId}`)
            .then(res => setGroupInfo(res.data))
            .catch(err => console.log(err));
    };

    useEffect(() => {
        if (groupId) {
            socket.emit("join_group", groupId);
            axios.get(`http://localhost:5000/messages/${groupId}`).then(res => setMessages(res.data));
            fetchGroupInfo(); // Fetch group details
        }
    }, [groupId]);
    
    useEffect(() => {
        const receiveMessageHandler = (data) => setMessages((list) => [...list, data]);
        socket.on("receive_message", receiveMessageHandler);
        return () => socket.off("receive_message", receiveMessageHandler);
    }, []);

    const scrollToBottom = () => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }) };
    useEffect(() => { scrollToBottom() }, [messages]);

    const sendMessage = async () => {
        if (currentMessage !== "" && currentUser) {
            const messageData = { group: groupId, user: currentUser._id, message: currentMessage };
            await socket.emit("send_message", messageData);
            setCurrentMessage("");
        }
    };

    if (!currentUser) return <div>Please select a user to join the chat.</div>;

    return (
        <>
            <div className="chat-window">
                <div className="chat-header">
                    <p>{groupInfo?.name || 'Group Chat'}</p>
                    <div className="chat-options">
                        <Link to="/booking" className="btn btn-sm btn-outline-light">Book Complex</Link>
                        <Link to="/ai-chat" className="btn btn-sm btn-outline-light">AI Helper</Link>
                        <button className="btn btn-sm btn-outline-light" onClick={() => setShowAddMemberModal(true)}>Add Members</button>
                    </div>
                </div>
                <div className="chat-body">
                    {messages.map((msg) => (
                        <div className="message" key={msg._id} id={currentUser._id === msg.user._id ? "you" : "other"}>
                            <div>
                                <div className="message-content"><p>{msg.message}</p></div>
                                <div className="message-meta"><p id="author">{msg.user.name}</p><p id="time">{new Date(msg.createdAt).toLocaleTimeString()}</p></div>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
                <div className="chat-footer">
                    <input type="text" value={currentMessage} placeholder="Hey..."
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    />
                    <button onClick={sendMessage}>&#9658;</button>
                </div>
            </div>

            <Modal show={showAddMemberModal} onHide={() => setShowAddMemberModal(false)}>
                <Modal.Header closeButton><Modal.Title>Add New Members</Modal.Title></Modal.Header>
                <Modal.Body>
                    <AddMemberSearch groupId={groupId} currentMembers={groupInfo.users} onUserAdded={() => { fetchGroupInfo(); setShowAddMemberModal(false); }} />
                </Modal.Body>
                <Modal.Footer><Button variant="secondary" onClick={() => setShowAddMemberModal(false)}>Close</Button></Modal.Footer>
            </Modal>
        </>
    );
};

export default GroupChat;
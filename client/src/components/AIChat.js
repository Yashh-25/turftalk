// client/src/components/AIChat.js
import React, { useState } from 'react';
import axios from 'axios';
import './GroupChat.css'; // Reusing the chat styling

const AIChat = () => {
    const [messages, setMessages] = useState([{ id: 'initial', text: 'Hello! Ask me something.', sender: 'AI' }]);
    const [currentMessage, setCurrentMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const sendMessage = async () => {
        if (currentMessage.trim() === '' || isLoading) return;

        const userMessage = { id: Date.now(), text: currentMessage, sender: 'You' };
        setMessages(prev => [...prev, userMessage]);
        setCurrentMessage('');
        setIsLoading(true);

        try {
            // Call your new backend endpoint
            const response = await axios.post('http://localhost:5000/api/gemini-chat', {
                message: currentMessage
            });
            
            const aiResponse = { id: Date.now() + 1, text: response.data.message, sender: 'AI' };
            setMessages(prev => [...prev, aiResponse]);

        } catch (error) {
            const errorResponse = { id: Date.now() + 1, text: 'Sorry, I encountered an error.', sender: 'AI' };
            setMessages(prev => [...prev, errorResponse]);
            console.error("Error fetching AI response:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="chat-window">
            <div className="chat-header"><p>AI Assistant (Gemini)</p></div>
            <div className="chat-body">
                {messages.map((msg) => (
                    <div className="message" key={msg.id} id={msg.sender === 'You' ? "you" : "other"}>
                        <div>
                            <div className="message-content"><p>{msg.text}</p></div>
                            <div className="message-meta"><p id="author">{msg.sender}</p></div>
                        </div>
                    </div>
                ))}
                {isLoading && <div className="message" id="other"><div className="message-content"><p><i>Typing...</i></p></div></div>}
            </div>
            <div className="chat-footer">
                <input
                    type="text"
                    value={currentMessage}
                    placeholder="Ask the AI..."
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    disabled={isLoading}
                />
                <button onClick={sendMessage} disabled={isLoading}>&#9658;</button>
            </div>
        </div>
    );
};

export default AIChat;
// Make sure this code runs once the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Add event listener to the input field to detect the Enter key
    const userInputElem = document.getElementById('userInput');
    userInputElem.addEventListener('keypress', handleKeypress);

    // Handle pressing Enter key
    function handleKeypress(event) {
        if (event.key === 'Enter') {
            sendMessage();
        }
    }

    // Function to send messages
    async function sendMessage() {
        const sanitizedInput = userInputElem.value.replace(/[\u007F-\uFFFF]/g, ''); // Remove invalid characters
        if (sanitizedInput.trim() === '') return; // Don't send empty messages

        displayMessage(sanitizedInput, 'user');
        userInputElem.value = ''; // Clear the input field

        try {
            const response = await fetch('http://localhost:11434/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    "model": "llama2", // Make sure the model name matches what you are running with ollama
                    "messages": [
                        {
                            "role": "user",
                            "content": sanitizedInput
                        }
                    ],
                    "stream": false
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const responseData = await response.json();
            // Ollama response format: .message.content (new), .response (old)
            const assistantMessage = responseData.message?.content || responseData.response;
            displayMessage(assistantMessage, 'system');
        } catch (error) {
            console.error('Error sending the request:', error);
            displayMessage(`Error: ${error.message}`, 'system');
        }
    }

    // Function to display different types of messages in the chat interface
    function displayMessage(message, sender) {
        const chatHistory = document.getElementById('chatHistory');
        const messageContainer = document.createElement('div');
        messageContainer.classList.add('message-container', `${sender}-message`);

        const avatarDiv = document.createElement('div');
        avatarDiv.classList.add('message-avatar');
        avatarDiv.style.backgroundImage = sender === 'user'
            ? 'url("static/user.jpg")'
            : 'url("static/system.jpg")';

        const messageBubble = document.createElement('div');
        messageBubble.classList.add('message-bubble');

        // Handle code blocks formatted with triple backticks
        if (message.startsWith('``````')) {
            const codeContent = message.slice(3, -3); // Remove backticks
            const codeElement = document.createElement('pre');
            codeElement.textContent = codeContent;
            messageBubble.appendChild(codeElement);
        }
        // Handle markdown images: ![Alt Text](Image URL)
        else if (/\!\[([^\]]*)\]\(([^)]+)\)/.test(message)) {
            const markdownImageRegex = /\!\[([^\]]*)\]\(([^)]+)\)/;
            const matches = message.match(markdownImageRegex);

            if (matches && matches[2]) {
                const altText = matches[1];
                const imageUrl = matches[2];
                const imageElement = document.createElement('img');
                imageElement.setAttribute('src', imageUrl);
                imageElement.setAttribute('alt', altText);
                imageElement.classList.add('chat-image');
                messageBubble.appendChild(imageElement);
            } else {
                messageBubble.textContent = message;
            }
        }
        // Plain text message
        else {
            messageBubble.textContent = message;
        }

        messageContainer.appendChild(avatarDiv);
        messageContainer.appendChild(messageBubble);

        chatHistory.appendChild(messageContainer);
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }
});

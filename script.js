// Your Google Apps Script Web App URL
const scriptURL = 'https://script.google.com/macros/s/AKfycbwWOY2NBXfgMoZ6Dt3xia5KOTqKyTI0ZvmLg5yCkeIKY11_xYnKgayyNen5sjxK9QmkKA/exec';

const savePost = async () => {
    const input = document.getElementById('post-input');
    const btn = document.getElementById('submit-btn');
    const text = input.value.trim();

    if (!text) return;

    // UI Feedback: Disable button and show loading state
    btn.disabled = true;
    btn.innerText = "...";

    try {
        // Sending data to Google Sheets
        await fetch(scriptURL, {
            method: 'POST',
            mode: 'no-cors', // Essential for Google Apps Script
            cache: 'no-cache',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content: text })
        });

        // Clear input field on success
        input.value = "";
        
        // Brief delay to allow Google's servers to process the new row 
        // before we fetch the updated list
        setTimeout(loadPosts, 1000);
    } catch (error) {
        console.error('Error saving post:', error);
        alert("Oops! Something went wrong. Check the console for details.");
    } finally {
        btn.disabled = false;
        btn.innerText = "Publish";
    }
};

const loadPosts = async () => {
    const container = document.getElementById('posts-container');
    
    try {
        const response = await fetch(scriptURL);
        const posts = await response.json();
        
        if (posts.length === 0) {
            container.innerHTML = `<p style="color: #86868b; text-align: center; margin-top: 20px;">No posts yet. Be the first to share!</p>`;
            return;
        }

        // Generate HTML for each post and reverse so newest is at the top
        container.innerHTML = posts.map(post => `
            <div class="post-card">
                <small>${new Date(post.timestamp).toLocaleDateString()} • ${new Date(post.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</small>
                <p>${post.content}</p>
            </div>
        `).reverse().join('');

    } catch (error) {
        console.error('Error loading posts:', error);
        container.innerHTML = `<p style="color: #86868b; text-align: center; margin-top: 20px;">Waiting for the first post...</p>`;
    }
};

// Load existing posts when the page finishes loading
window.onload = loadPosts;
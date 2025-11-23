const USERS_KEY = "users_list";
    const CURRENT_USER_KEY = "current_user";
    const POSTS_KEY = "all_posts";

    // DOM Elements
    const appContainer = document.querySelector(".app-container");
    const authPage = document.getElementById("authPage");

    const loginBox = document.getElementById("loginBox");
    const signupBox = document.getElementById("signupBox");
    const loginEmail = document.getElementById("loginEmail");
    const loginPass = document.getElementById("loginPass");
    const signupName = document.getElementById("signupName");
    const signupEmail = document.getElementById("signupEmail");
    const signupPass = document.getElementById("signupPass");
    const btnLogin = document.getElementById("btnLogin");
    const btnSignup = document.getElementById("btnSignup");

    const logoutBtnTop = document.getElementById("logoutBtnTop");
    const postText = document.getElementById("postText");
    const postImage = document.getElementById("postImage");
    const btnCreatePost = document.getElementById("btnCreatePost");
    const postFeed = document.getElementById("postFeed");
    const searchInput = document.getElementById("searchInput");
    const sortSelect = document.getElementById("sortSelect");

    const createAccountBtn = document.getElementById("createAccountBtn");
    const signInBtn = document.getElementById("signInBtn");
    const btnBack = document.getElementById("btnBack");
    const linkSignup = document.getElementById("linkSignup");

    // NEW DOM ELEMENTS FOR AVATAR
    const current_user_avatar = document.getElementById("current_user_avatar");
    const current_user_img = document.getElementById("current_user_img");
    const create_post_img = document.getElementById("create_post_img");
    // NEW DOM ELEMENT FOR USER TITLE
    const userTitle = document.getElementById("userTitle"); // Get the h1 element


    let posts = JSON.parse(localStorage.getItem(POSTS_KEY)) || [];
    const save = (key, val) => localStorage.setItem(key, JSON.stringify(val));
    const load = (key) => JSON.parse(localStorage.getItem(key) || "[]");

    // TABS/Form Switch Logic
    const handleTabClick = (isLogin) => {
        if (isLogin) {
            loginBox.classList.remove("hidden");
            signupBox.classList.add("hidden");
            signupName.value = signupEmail.value = signupPass.value = "";
        } else {
            loginBox.classList.add("hidden");
            signupBox.classList.remove("hidden");
            loginEmail.value = loginPass.value = "";
        }
    };

    // Event Listeners for switching forms
    createAccountBtn.onclick = () => handleTabClick(false);
    signInBtn.onclick = () => handleTabClick(true);
    btnBack.onclick = () => handleTabClick(true);
    linkSignup.onclick = () => handleTabClick(false);

    // SIGNUP (Unchanged logic)
    btnSignup.onclick = () => {
        const name = signupName.value.trim(), email = signupEmail.value.trim(), pass = signupPass.value.trim();
        if (!name || !email || !pass) return alert("Fill all fields!");
        let users = load(USERS_KEY);
        if (users.find(u => u.email === email)) return alert("Email already exists!");
        users.push({ name, email, pass }); save(USERS_KEY, users);
        alert("Signup successful! Please login.");
        handleTabClick(true);
    };

    // LOGIN (Unchanged logic)
    btnLogin.onclick = () => {
        const email = loginEmail.value.trim(), pass = loginPass.value.trim();
        let users = load(USERS_KEY);
        let user = users.find(u => u.email === email && u.pass === pass);
        if (!user) return alert("Incorrect email or password!");
        save(CURRENT_USER_KEY, user);
        openDashboard();
    };

    // OPEN DASHBOARD 
    function openDashboard() {
        const user = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
        if (!user) return;

        // --- START: MODIFIED SECTION ---
        // Set the Top Bar Title to the User's Name
        userTitle.textContent = user.name;
        // --- END: MODIFIED SECTION ---

        // Get user's initials for the placeholder icon
        const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2);
        const avatarUrl = `https://previews.123rf.com/images/metelsky/metelsky1809/metelsky180900233/109815470-man-avatar-profile-male-face-icon-vector-illustration.jpg `;

        // Set avatar in the top bar
        current_user_img.src = avatarUrl;
        current_user_avatar.style.display = 'block';

        // Set avatar in the create post area
        create_post_img.src = avatarUrl;

        authPage.classList.add("hidden");
        appContainer.classList.remove("logged-out");
        appContainer.classList.add("logged-in");

        renderPosts();
    }

    const handleLogout = () => {
        localStorage.removeItem(CURRENT_USER_KEY);
        alert("Logged out successfully!");

        authPage.classList.remove("hidden");
        appContainer.classList.add("logged-out");
        appContainer.classList.remove("logged-in");

        // Reset top bar avatar display and title
        current_user_avatar.style.display = 'none';
        userTitle.textContent = 'Home'; // Resetting title on logout

        handleTabClick(true);
    }
    logoutBtnTop.onclick = handleLogout;

    // --- Initialization ---
    if (localStorage.getItem(CURRENT_USER_KEY)) {
        openDashboard();
    } else {
        authPage.classList.remove("hidden");
        appContainer.classList.add("logged-out");
        handleTabClick(true); // Ensure login box is visible by default
    }
    // --- End Initialization ---


    // CREATE POST (Unchanged logic)
    btnCreatePost.onclick = () => {
        const user = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
        if (!user) return alert("Login to post!");
        const text = postText.value.trim(); const img = postImage.value.trim();
        if (!text && !img) return alert("Write something or add image URL!");

        // Get user's initials for the placeholder icon
        const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2);

        posts.unshift({
            id: Date.now(),
            username: user.name,
            userInitials: initials,
            text,
            img,
            time: new Date().toLocaleString(),
            likes: 0,
            likedBy: []
        });
        save(POSTS_KEY, posts);
        postText.value = postImage.value = "";
        renderPosts();
    };

    // RENDER POSTS 
    function renderPosts() {
        const user = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
        if (!user) return;

        let filtered = [...posts];
        filtered.forEach(post => { if (!post.likedBy) { post.likedBy = []; } });
        const q = searchInput.value.toLowerCase();
        if (q) filtered = filtered.filter(p => p.text.toLowerCase().includes(q));

        const sortVal = sortSelect.value;
        if (sortVal === 'latest') filtered.sort((a, b) => parseInt(b.id) - parseInt(a.id));
        else if (sortVal === 'oldest') filtered.sort((a, b) => parseInt(a.id) - parseInt(b.id));
        else if (sortVal === 'mostLiked') filtered.sort((a, b) => b.likes - a.likes);

        postFeed.innerHTML = "";
        filtered.forEach(post => {

            const isLiked = post.likedBy.includes(user.name);
            const likeIcon = isLiked ? "❤️" : "🤍";

            // Ensure initials are available, or generate them
            const initials = post.username.split(' ').map(n => n[0]).join('').substring(0, 2);
            const avatarUrl = `https://previews.123rf.com/images/metelsky/metelsky1809/metelsky180900233/109815470-man-avatar-profile-male-face-icon-vector-illustration.jpg`;


            const div = document.createElement("div");
            div.className = "post";
            div.innerHTML = `
                <div class="post-avatar">
                    <img src="${avatarUrl}" alt="User Icon"/>
                </div>
                <div class="post-main">
                    <div class="post-header">
                        <b>${post.username}</b>
                        <span class="handle">@${post.username.toLowerCase().replace(/\s/g, '_')}</span>
                        <span class="time">· ${post.time.split(',')[0]}</span>
                    </div>
                    
                    <div class="post-content">${post.text}</div>
                    ${post.img ? `<img src="${post.img}" alt="Post Image">` : ""}
                    
                    <div class="post-actions">
                        <button class="like-btn ${isLiked ? 'liked' : ''}" data-id="${post.id}">
                            ${likeIcon} ${post.likes}
                        </button>
                        <button style="color:#1d9bf0;">💬 comment 0</button>
                        <button style="color:#17bf63;">🔁 repost 0</button>
                        ${user.name === post.username ? `<button class="edit-btn" data-id="${post.id}">🖊 Edit</button><button class="delete-btn" data-id="${post.id}">🗑️ Delete</button>` : ""}
                    </div>
                </div>
            `;
            postFeed.appendChild(div);
        });
        attachPostEvents();
    }

    // ATTACH POST EVENTS (MODIFIED EDIT LOGIC)
    function attachPostEvents() {
        const user = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
        if (!user) return;

        document.querySelectorAll(".like-btn").forEach(btn => {
            btn.onclick = () => {
                const id = parseInt(btn.dataset.id);
                const post = posts.find(p => p.id === id);

                if (!post.likedBy) post.likedBy = [];

                const userHasLiked = post.likedBy.includes(user.name);

                if (userHasLiked) {
                    post.likes--;
                    post.likedBy = post.likedBy.filter(name => name !== user.name);
                } else {
                    post.likes++;
                    post.likedBy.push(user.name);
                }

                save(POSTS_KEY, posts);
                renderPosts();
            };
        });

        // --- START: MODIFIED EDIT SECTION ---
        document.querySelectorAll(".edit-btn").forEach(btn => {
            btn.onclick = () => {
                const id = parseInt(btn.dataset.id);
                const post = posts.find(p => p.id === id);

                // 1. Prompt for Post Text
                const newText = prompt("Edit post text:", post.text);
                
                // If the user cancels the text edit, stop the process
                if (newText === null) return; 

                // 2. Prompt for Image URL
                const newImage = prompt("Edit image URL (leave empty to remove/keep current):", post.img || "");
                
                // If the user cancels the image edit, stop the process
                if (newImage === null) return;
                
                // Check if changes were actually made
                if (newText.trim() !== post.text || newImage.trim() !== (post.img || "")) {
                    // Apply changes
                    post.text = newText.trim();
                    post.img = newImage.trim();
                    
                    // Save and re-render
                    save(POSTS_KEY, posts);
                    renderPosts();
                }
            }
        });
        // --- END: MODIFIED EDIT SECTION ---
        
        document.querySelectorAll(".delete-btn").forEach(btn => { btn.onclick = () => { const id = parseInt(btn.dataset.id); if (confirm("Delete this post?")) { posts = posts.filter(p => p.id !== id); save(POSTS_KEY, posts); renderPosts(); } } });
    }

    searchInput.oninput = renderPosts;
    sortSelect.onchange = renderPosts;


  

// ======================================
// 1. SELECTING HTML ELEMENTS
// ======================================

const postInput = document.getElementById("postInput");
const charCount = document.getElementById("charCount");
const publishButton = document.getElementById("publishButton");

const postsContainer = document.querySelector(".posts");

const tabs = document.querySelectorAll(".tab");


// ======================================
// 2. CHARACTER COUNTER
// ======================================

postInput.addEventListener("input", function () {

    const text = postInput.value;

    const length = text.length;

    charCount.textContent = length + " / 280";

    publishButton.disabled = text.trim().length === 0;

});


// ======================================
// 3. CREATE A NEW POST
// ======================================

function createPost(content) {

    const post = document.createElement("article");

    post.className = "post";

    post.dataset.following = "false";

    // Create avatar

    const avatar = document.createElement("div");

    avatar.className = "avatar";

    avatar.textContent = "M";


    // Create post content container

    const postContent = document.createElement("div");

    postContent.className = "post-content";


    // Author information

    const author = document.createElement("div");

    author.className = "post-author";

    const name = document.createElement("strong");

    name.textContent = "Mridul";

    const username = document.createElement("span");

    username.textContent = "@mridul · now";

    author.append(name, username);


    // Actual post text

    const paragraph = document.createElement("p");

    paragraph.textContent = content;


    // Post interaction buttons

    const actions = document.createElement("div");

    actions.className = "post-actions";

    const replyButton = document.createElement("button");

    replyButton.textContent = "💬 0";

    const repostButton = document.createElement("button");

    repostButton.textContent = "🔁 0";

    const likeButton = document.createElement("button");

    likeButton.textContent = "♡ 0";

    likeButton.dataset.action = "like";

    const bookmarkButton = document.createElement("button");

    bookmarkButton.textContent = "▢";

    bookmarkButton.dataset.action = "bookmark";


    // Put everything together

    actions.append(
        replyButton,
        repostButton,
        likeButton,
        bookmarkButton
    );

    postContent.append(
        author,
        paragraph,
        actions
    );

    post.append(
        avatar,
        postContent
    );


    // Insert the post at the top

    postsContainer.prepend(post);

}


// ======================================
// 4. PUBLISH BUTTON
// ======================================

publishButton.addEventListener("click", function () {

    const content = postInput.value.trim();

    if (content === "") {
        return;
    }

    createPost(content);

    postInput.value = "";

    charCount.textContent = "0 / 280";

    publishButton.disabled = true;

});


// ======================================
// 5. LIKE AND BOOKMARK FUNCTIONALITY
// ======================================

postsContainer.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (!button || !postsContainer.contains(button)) {
        return;
    }

    const action = button.dataset.action;

    if (action === "like") {

        const liked = button.dataset.liked === "true";

        const count = Number(
            button.textContent.replace("♡", "").replace("♥", "").trim()
        );

        const newCount = liked ? count - 1 : count + 1;

        button.textContent = liked
            ? "♡ " + newCount
            : "♥ " + newCount;

        button.dataset.liked = String(!liked);

    }


    if (action === "bookmark") {

        const bookmarked = button.dataset.bookmarked === "true";

        button.textContent = bookmarked ? "▢" : "▣";

        button.dataset.bookmarked = String(!bookmarked);

    }

});


// ======================================
// 6. FOR YOU AND FOLLOWING TABS
// ======================================

tabs.forEach(function (tab) {

    tab.addEventListener("click", function () {

        tabs.forEach(function (item) {
            item.classList.remove("active");
        });

        tab.classList.add("active");

        const selectedTab = tab.textContent.trim();

        const allPosts = document.querySelectorAll(".post");

        allPosts.forEach(function (post) {

            if (selectedTab === "For you") {

                post.style.display = "flex";

            } else {

                post.style.display =
                    post.dataset.following === "true"
                    ? "flex"
                    : "none";

            }

        });

    });

});

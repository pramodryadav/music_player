
let albumSongs = [];
let songs = [];

let favSongs = new Set(
    JSON.parse(localStorage.getItem("likedSongs") || "[]")
  );
let playLists = JSON.parse(localStorage.getItem("playlist")) || [];
let isPlaying = false;
const audio = new Audio();
//audio.preload = "metadata";
const { album_id } = getParams();
const albumBgEle = document.querySelector(".album-bg");
const songContainerEle = document.getElementById("album-song-list");
const albumInfoEle = document.getElementById("album-info");
const headerBtn = document.getElementById("headerBtn");
const footerSongImg = document.querySelector(".footer-song-img");
const footerSongName = document.querySelector(".song-name");
const footerSongArtists = document.querySelector(".song-artists");
const footerPlayBtn = document.getElementById("footerPlayBtn");
const progressBar = document.getElementById("progressBar");
const totalTimeEl = document.querySelector(".total-time");
const currentTimeEl = document.querySelector(".current-time");
const playNextBtn = document.querySelector(".footerBtn.next");
const playPreBtn = document.querySelector(".footerBtn.pre");
const footerLikeIcon = document.getElementById("footer-like-icon");

let activeSongId = null;
const songOptions = document.getElementById("songOptionsContainer");
const playlistSubMenu = document.getElementById("playlistSubMenu");
const playlistContainer = document.querySelector("#playlistSubMenu .options");
const searchInput = document.querySelector(".search-bar");
let currentMenuAnchor = null;
let currentSongId = null;

function getParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        album_id: params.get("genre_id")
    };
}

const fetchAlbum = async () => {
    try {

        const albumRes = await fetch("./albums.json");

        if (!albumRes.ok) {
            throw new Error("Error fetching albums")
        }


        let albums = await albumRes.json();

        let album = albums.find(album => album.id === album_id);
        if (!album) {
            throw new Error("Album not found");
        }

        const songs = JSON.parse(localStorage.getItem("songs")) || []

        albumSongs = songs.filter((song) => song.album_id === album_id);

    
        //albumBgEle.style.backgroundColor = album.bg_color;
        preparePage(albumSongs);
        albumInfoEle.innerHTML = createAlbumInfo(album);
    } catch (error) {
        console.error("Error fetching songs", error.message)
    }

}


fetchAlbum();

function debounce(func, delay ){
    let timeId ;
    return function(...args){
        clearTimeout(timeId);
        timeId = setTimeout(function(){func(...args)},delay)
    }

}

function handleSearch(e) {
    console.log("e",e);
    
    songContainerEle.innerHTML = albumSongs.filter((song) => {
        let value = e.target.value.trim().toLowerCase();
        if (!value) return true
        return song.artist.toLowerCase().includes(value) || song.title.toLowerCase().includes(value)
    }).map((song, id) => createSong(song, id)).join("");



}

searchInput.addEventListener("input", debounce(handleSearch, 300));



function preparePage(songs) {

    songContainerEle.innerHTML = songs.map((song, id) => createSong(song, id)).join("");

}


function createAlbumInfo(album) {
    return ` <div class="album-img-container">
               <img src=${album.image}>
               
             </div>
            <div class="album-detail">
                <span class="album-type">${album.playlist_type}</span>
                <h1 class="album-name">${album.name}</h1>
                <span class="album-desc">${album.desc}</span>
                <h3 class="logo-for-player">♪Vibes</h3>
            </div>
            `
}




function createSong(song, id) {

    let liked =  favSongs.has(song.id)

    return `<div class="song-list-grid item" data-id="${song.id}">
                        <div><span>${id + 1}</span></div>
                        <div class="song-info">
                            <div class="song-img-container">
                                <img class="song-img" src="${song.image}" />
                                <div class="songBtn">
                                    <svg class="play"  xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24">
                                        <path fill="currentcolor" d="M8 5v14l11-7z" />
                                    </svg>
                                    <svg class="pause hidden" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24">
                                    <path fill="currentcolor" d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                                </svg>
                                </div>
                               
                            </div>

                            <div class="song-name-artist">
                                <p class="song-name">${song.title}</p>
                                <p class="song-artists">${song.artist}</p>
                            </div>
                        </div>
                         
                        <div><span>${song.artist}</span></div>
                        <div><span>${song.duration}</span></div>
                        <div class="song-actions">
                            <svg class="like-icon ${ liked ? "liked" : ""}"   aria-hidden="true" viewBox="0 0 24 24" width="24" height="24">
                            <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                            </svg>
                            <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24">
                                <circle cx="5" cy="12" r="2" fill="currentColor"></circle>
                                <circle cx="12" cy="12" r="2" fill="currentColor"></circle>
                                <circle cx="19" cy="12" r="2" fill="currentColor"></circle>
                            </svg>

                        </div>
                    </div>
            `
}



function likeSong(songId, iconEle) {

    let liked = true;

    if (favSongs.has(songId)) {
        liked = false;
        favSongs.delete(songId)

    } else {
        favSongs.add(songId)
    }


    localStorage.setItem(
        "likedSongs",
        JSON.stringify([...favSongs])
      );


    footerLikeIcon.classList.toggle("liked", liked)


    if (iconEle) {
        iconEle.classList.toggle("liked", liked)
    } else {
        const songItem = document.querySelector(`.song-list-grid[data-id="${songId}"]`);
        if (songItem) {
            const likeIcon = songItem.querySelector(".like-icon");
            if (likeIcon) {
                likeIcon.classList.toggle("liked", liked);
            }
        }
    }
}

//event delegation

songContainerEle.addEventListener("click", function (e) {
    const playBtn = e.target.closest(".songBtn");
    const likeBtn = e.target.closest(".like-icon");
    const moreBtn = e.target.closest(".song-actions svg:nth-child(2)");

    if (moreBtn) {
        openSongOptions(moreBtn);
        return;
    }

    if (likeBtn) {
        const songItem = likeBtn.closest(".song-list-grid");
        const songId = Number(songItem.dataset.id);

        likeSong(songId, likeBtn);
        return;
    }

    if (playBtn) {
        const songItem = playBtn.closest(".song-list-grid");
        const songId = Number(songItem.dataset.id);

        const song = albumSongs.find(song => song.id === songId);

        // If already playing the same song
        if (currentSongId === songId) {

            if (!audio.paused) {

                audio.pause();
            } else {

                audio.play();
            }

            togglePlayPauseIcon(songId);

        } else {
            playSong(song);
        }
    }

})

function playSong(song) {

    audio.src = song.file;
    audio.play();
    isPlaying = true;
    currentSongId = song.id;
    togglePlayPauseIcon(song.id);
    updateFooter(song.id)
}


function updatePlayIcons(currSongId) {

    const songElements = document.querySelectorAll(".song-list-grid");

    songElements.forEach((songItem) => {

        if (!songItem || !songItem.dataset.id) return;
        const songId = Number(songItem.dataset.id);


        const playBtn = songItem.querySelector(".songBtn .play");
        const pauseBtn = songItem.querySelector(".songBtn .pause")

        if (currSongId === songId && !audio.paused) {
            pauseBtn.classList.remove("hidden");
            playBtn.classList.add("hidden")
        } else {
            pauseBtn.classList.add("hidden");
            playBtn.classList.remove("hidden")
        }
    });

}


function togglePlayPauseIcon(songId) {
    const headerPlayBtn = document.querySelector("#headerBtn .play");
    const headerPauseBtn = document.querySelector("#headerBtn .pause");
    const footerPlayBtn = document.querySelector("#footerPlayBtn .play");
    const footerPauseBtn = document.querySelector("#footerPlayBtn .pause");

    if (audio.paused) {
        headerPlayBtn.classList.remove("hidden")
        headerPauseBtn.classList.add("hidden")
        footerPlayBtn.classList.remove("hidden")
        footerPauseBtn.classList.add("hidden")
    } else {
        headerPlayBtn.classList.add("hidden")
        headerPauseBtn.classList.remove("hidden")
        footerPlayBtn.classList.add("hidden")
        footerPauseBtn.classList.remove("hidden")
    }
    updatePlayIcons(songId);
}

function mainPlayPauseBtnClick() {
    if (currentSongId) {
        if (!audio.paused) {
            audio.pause();
        } else {
            audio.play();
        }

        togglePlayPauseIcon(currentSongId);
        return
    }
    const song = albumSongs[0];
    playSong(song)
}

headerBtn.addEventListener("click", mainPlayPauseBtnClick);
footerPlayBtn.addEventListener("click", mainPlayPauseBtnClick)
audio.addEventListener("ended", playNextSong);
playNextBtn.addEventListener("click", playNextSong);
playPreBtn.addEventListener("click", playPreSong)

audio.addEventListener("loadedmetadata", () => {
    progressBar.max = audio.duration;
    totalTimeEl.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", function () {
    progressBar.value = audio.currentTime
    currentTimeEl.textContent = formatTime(audio.currentTime);
    const progressPercent = (audio.currentTime / audio.duration) * 100;
    progressBar.style.setProperty("--progress", `${progressPercent}%`);
});

progressBar.addEventListener("input", () => {
    audio.currentTime = progressBar.value;
});

footerLikeIcon.addEventListener("click", function () {
    likeSong(currentSongId, null);
})

function playNextSong() {
    const currIndex = albumSongs.findIndex((song) => song.id === currentSongId);
    let nextIndex = (currIndex + 1) % albumSongs.length
    playSong(albumSongs[nextIndex])
}

function playPreSong() {
    let currIndex = albumSongs.findIndex((song) => song.id === currentSongId);
    let preIndex = (currIndex - 1 + albumSongs.length) % albumSongs.length
    playSong(albumSongs[preIndex])
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
}

function updateFooter(songId) {
    const song = albumSongs.find(song => song.id === songId);
    let liked =  favSongs.has(songId)

    footerSongImg.src = song.image;
    footerSongImg.alt = song.title;
    footerSongName.textContent = song.title;
    footerSongArtists.textContent = song.artist;
    footerLikeIcon.classList.toggle("liked", liked);

}


function openSongOptions(icon) {

    if (!icon || !songOptions) return;

    const songRow = icon.closest(".song-list-grid");
    if (!songRow) return;

    activeSongId = Number(songRow.dataset.id);

    // Toggle if same icon clicked
    if (currentMenuAnchor === icon) {
        closeAllMenus();
        return;
    }

    currentMenuAnchor = icon;
    const iconRect = icon.getBoundingClientRect();

    const gap = 0;
    const menuHeight = songOptions.offsetHeight;


    // Calculate position relative to icon (right-aligned)
    let top = iconRect.bottom + gap;
    let right = window.innerWidth - iconRect.right;


    if (top + menuHeight > window.innerHeight) {
        top = window.innerHeight - menuHeight - 10;
    }

    songOptions.style.position = "fixed";
    songOptions.style.right = `${right}px`;
    songOptions.style.top = `${top}px`;
    songOptions.classList.remove("hidden");

    setTimeout(() => {
        console.log("added event listener");
        document.addEventListener("click", closeMenuOnClickOutside);
        window.addEventListener("resize", closeAllMenus);
        window.addEventListener("scroll", closeAllMenus, true);
    }, 0);
}


function closeAllMenus() {
    songOptions.classList.add("hidden");
    hideSubMenus();
    currentMenuAnchor = null;
    activeSongId = null;
    document.removeEventListener("click", closeMenuOnClickOutside);
    window.removeEventListener("resize", closeAllMenus);
    window.removeEventListener("scroll", closeAllMenus, true);
}

function closeMenuOnClickOutside(event) {
    const clickedMoreBtn = event.target.closest(".song-actions svg:nth-child(2)");

    // ignore click on more buttons
    if (clickedMoreBtn) {
        hideSubMenus();
        return;
    }

    if (!songOptions.contains(event.target)
    ) {

        closeAllMenus()
    }
}

function openPlaylistModal() {
    document.getElementById("createPlaylistModal").style.display = "flex"
}

function closePlaylistModal() {
    document.getElementById("createPlaylistModal").style.display = "none"
}

function renderPlayList() {
    const container = document.querySelector(".playlist-container");

    container.innerHTML = "";
    playLists.forEach((playlist) => {
        const div = document.createElement("div");
        div.classList.add("nav-item");
        div.innerHTML = `<span>${playlist.name}</span>`;
        div.addEventListener("click", function () {
            openPlayList(playlist.id)
        });
        container.appendChild(div)
    })
}

function savePlaylist() {
    const nameInput = document.getElementById("playlistNameInput");
    const descInput = document.getElementById("playlistDescInput");
    const name = nameInput.value.trim();
    const desc = descInput.value.trim();
    if (!name) {
        alert("Please enter playlist name");
        return
    }

    playLists.push({
        id: playLists.length + 1,
        name: name,
        songs: [],
        "bg_color": "rgb(16, 208, 160)",
        "playlist_type": "Public Playlist",
        "desc": desc,
        "image": "https://sajarutyoga.com/wp-content/uploads/2020/06/Playlist-icon-768x432.png",
    });

    localStorage.setItem("playlist", JSON.stringify(playLists))

    nameInput.value = "";
    descInput.value = ""
    closePlaylistModal();
    renderPlayList();
    listPlaylist();
}

renderPlayList();

function hideSubMenus() {
    playlistSubMenu.classList.add("hidden");

}

function positionSubMenu(parentItem, subMenu) {
    const rect = parentItem.getBoundingClientRect();
    subMenu.style.position = "fixed";
    subMenu.style.top = `${rect.top}px`;
    subMenu.style.left = `${rect.right + 4}px`;
}

songOptions.addEventListener("mouseover", (e) => {
    const addPlaylist = e.target.closest(".add-to-playlist");

    if (addPlaylist) {
        positionSubMenu(addPlaylist, playlistSubMenu);
        playlistSubMenu.classList.remove("hidden");
    }

});


function addSongToPlaylist(songId, playlistId) {
    const playlist = playLists.find(p => p.id === playlistId);
    if (!playlist) return;

    if (!playlist.songs.includes(songId)) {
        playlist.songs.push(songId);
        localStorage.setItem("playlist", JSON.stringify(playLists));
    }

    closeAllMenus();
}

function listPlaylist() {

    playlistContainer.innerHTML = ""; // clear once

    const fragment = document.createDocumentFragment();

    playLists.forEach(p => {
        const li = document.createElement("li");
        li.textContent = p.name;
        li.dataset.id = p.id;
        fragment.appendChild(li);
    });

    playlistContainer.appendChild(fragment); // attaches once
}


listPlaylist();

playlistContainer.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;

    addSongToPlaylist(activeSongId, Number(li.dataset.id));
});


function openPlayList(id) {
    window.location.href = `/playlist.html?playlist_id=${id}`
}

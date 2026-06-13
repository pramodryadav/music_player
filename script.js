let genres = [];
let allSongs = [];
let playLists = JSON.parse(localStorage.getItem("playlist")) || [];

let filteredSongs = [];
const genereEle = document.getElementById("genres");
const songContainerEle = document.getElementById("songs");
const songEle = document.getElementById("songs");
const searchInput = document.querySelector(".search-bar");



const fetchGenres = async () => {
    try {
        const res = await fetch("genres.json");
        if (!res.ok) {
            throw new Error("Error fetching genres")
        }

        genres = await res.json();
        populateGenre(genres)

    } catch (error) {
        console.error("Error fetching genres")
    }

}

const fetchSongs = async () => {
    try {
        const songRes = await fetch("./songs.json")
           
        if (!songRes.ok) {
            throw new Error("Error fetching songs")
        }

        let songs = await songRes.json();

        console.log("songs",songs);
        

        filteredSongs = songs;
        allSongs = songs;

        localStorage.setItem("songs", JSON.stringify(songs));

        populateSong(songs)


    } catch (error) {
        console.error("Error fetching genres", error)
    }

}




fetchGenres();
fetchSongs()

const populateGenre = (options) => {
    const innerHTML = options.map(option => createGener(option)).join("");
    genereEle.innerHTML = innerHTML
}

const populateSong = (songs) => {
    const innerHtml = songs.map((song) => createSong(song)).join("");
    songContainerEle.innerHTML = innerHtml;

}

// evnet delegation 



const createGener = (option) => {
    return `<option  value=${option.id}>${option.title}</option>`
}

const createSong = (song) => {
    return `<a href=/genre.html?genre_id=${song.album_id}>
    <div  class="song-card" >
                <div class="song_img_container">
                <img class="song_img" src=${song.image} />
                </div>
                <div class="song_detail">
                <p class="song-title">${song.title}</p>
                <p class="song-artist">${song.artist}</p>
                </div>

            </div>
            </a>
            `
}


genereEle.addEventListener("change", filterSong)

function filterSong(e) {

    let value = e.target.value;

    if (value === "0") {
        filteredSongs = allSongs;
    } else {

        filteredSongs = allSongs.filter(song => song.album_id === value)
    }

    populateSong(filteredSongs)
}


function openPlaylistModal() {
    document.getElementById("playlistModal").style.display = "flex"
}

function closePlaylistModal() {
    document.getElementById("playlistModal").style.display = "none"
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
    renderPlayList()
}

function handleSearch(e) {
    songContainerEle.innerHTML = filteredSongs.filter((song) => {
        let value = e.target.value.trim().toLowerCase();
        if (!value) return true
        return song.artist.toLowerCase().includes(value) || song.title.toLowerCase().includes(value)
    }).map((song, id) => createSong(song, id)).join("");



}

function debounce(func, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => func(...args), delay);
    };
}

searchInput.addEventListener("input", debounce(handleSearch, 300));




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

function openPlayList(id) {
    window.location.href = `/playlist.html?playlist_id=${id}`
}

renderPlayList()












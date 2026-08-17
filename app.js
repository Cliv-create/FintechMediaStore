let web3;
let contract;
let account;

const contractAddress = 'CONTRACT_ADDRESS'; // Оновити після деплою
const contractABI = [
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "url",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "MediaAdded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      }
    ],
    "name": "MediaDeleted",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_url",
        "type": "string"
      }
    ],
    "name": "addMedia",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_id",
        "type": "uint256"
      }
    ],
    "name": "deleteMedia",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getActiveMedia",
    "outputs": [
      {
        "components": [
          {
            "internalType": "uint256",
            "name": "id",
            "type": "uint256"
          },
          {
            "internalType": "string",
            "name": "url",
            "type": "string"
          },
          {
            "internalType": "address",
            "name": "owner",
            "type": "address"
          },
          {
            "internalType": "uint256",
            "name": "timestamp",
            "type": "uint256"
          },
          {
            "internalType": "bool",
            "name": "isDeleted",
            "type": "bool"
          }
        ],
        "internalType": "struct MediaStore.Media[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAllMedia",
    "outputs": [
      {
        "components": [
          {
            "internalType": "uint256",
            "name": "id",
            "type": "uint256"
          },
          {
            "internalType": "string",
            "name": "url",
            "type": "string"
          },
          {
            "internalType": "address",
            "name": "owner",
            "type": "address"
          },
          {
            "internalType": "uint256",
            "name": "timestamp",
            "type": "uint256"
          },
          {
            "internalType": "bool",
            "name": "isDeleted",
            "type": "bool"
          }
        ],
        "internalType": "struct MediaStore.Media[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "mediaCount",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "mediaItems",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "url",
        "type": "string"
      },
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "isDeleted",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

async function init() {
    if (typeof window.ethereum !== 'undefined') {
        web3 = new Web3(window.ethereum);
        try {
            const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
            account = accounts[0];
            contract = new web3.eth.Contract(contractABI, contractAddress);
            await loadMedia();
        } catch (error) {
            console.error('User denied account access', error);
        }
    } else {
        alert('MetaMask не встановлено!');
    }
}

async function loadMedia() {
    try {
        const mediaItems = await contract.methods.getActiveMedia().call();
        const container = document.getElementById('mediaContainer');
        container.innerHTML = '';

        mediaItems.forEach(media => {
            const col = document.createElement('div');
            col.className = 'col-md-4 mb-3';
            const date = new Date(Number(media.timestamp) * 1000).toLocaleString('uk-UA');
            const isOwner = media.owner.toLowerCase() === account.toLowerCase();

            const deleteBtn = isOwner
                ? `<button class="btn btn-sm btn-danger" onclick="deleteMedia(${media.id})">Видалити</button>`
                : '';

            col.innerHTML = `
                <div class="card">
                    <img src="${media.url}" class="card-img-top" alt="Media ${media.id}" style="height: 200px; object-fit: cover;">
                    <div class="card-body">
                        <p class="card-text">
                            <small>ID: ${media.id}</small><br>
                            <small>Власник: ${media.owner}</small><br>
                            <small>Дата: ${date}</small>
                        </p>
                        ${deleteBtn}
                    </div>
                </div>
            `;
            container.appendChild(col);
        });
    } catch (error) {
        console.error('Помилка завантаження медіа:', error);
    }
}

async function deleteMedia(mediaId) {
    try {
        await contract.methods.deleteMedia(mediaId).send({ from: account });
        await loadMedia();
    } catch (error) {
        console.error('Помилка видалення медіа:', error);
        alert('Помилка видалення медіа');
    }
}

document.getElementById('addMediaForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = document.getElementById('mediaUrl').value;

    try {
        await contract.methods.addMedia(url).send({ from: account });
        document.getElementById('addMediaForm').reset();
        await loadMedia();
    } catch (error) {
        console.error('Помилка додавання медіа:', error);
        alert('Помилка додавання медіа');
    }
});

window.addEventListener('load', init);

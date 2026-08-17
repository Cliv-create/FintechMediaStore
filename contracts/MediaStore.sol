// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MediaStore {
    struct Media {
        uint256 id;
        string url;
        address owner;
        uint256 timestamp;
        bool isDeleted;
    }

    Media[] public mediaItems;
    uint256 public mediaCount;

    event MediaAdded(uint256 id, string url, address owner, uint256 timestamp);
    event MediaDeleted(uint256 id);

    function addMedia(string memory _url) public {
        mediaItems.push(Media({
            id: mediaCount,
            url: _url,
            owner: msg.sender,
            timestamp: block.timestamp,
            isDeleted: false
        }));

        emit MediaAdded(mediaCount, _url, msg.sender, block.timestamp);
        mediaCount++;
    }

    function deleteMedia(uint256 _id) public {
        require(_id < mediaCount, "Media does not exist");
        require(mediaItems[_id].owner == msg.sender, "Only owner can delete");
        require(!mediaItems[_id].isDeleted, "Already deleted");

        mediaItems[_id].isDeleted = true;
        emit MediaDeleted(_id);
    }

    function getAllMedia() public view returns (Media[] memory) {
        return mediaItems;
    }

    function getActiveMedia() public view returns (Media[] memory) {
        uint256 activeCount = 0;
        for (uint256 i = 0; i < mediaCount; i++) {
            if (!mediaItems[i].isDeleted) {
                activeCount++;
            }
        }

        Media[] memory result = new Media[](activeCount);
        uint256 index = 0;

        for (uint256 i = 0; i < mediaCount; i++) {
            if (!mediaItems[i].isDeleted) {
                result[index] = mediaItems[i];
                index++;
            }
        }

        return result;
    }
}

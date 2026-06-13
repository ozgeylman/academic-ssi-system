// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract AcademicCredential {
    enum CredentialStatus {
        Active,
        Revoked,
        Expired
    }

    struct Credential {
        string credentialId;
        string cid;
        string credentialHash;
        address issuer;
        string holderDID;
        uint256 issuedAt;
        uint256 expiresAt;
        uint256 revokedAt;
        CredentialStatus status;
    }

    mapping(string => Credential) public credentials;
    mapping(string => bool) public credentialExists;
    mapping(address => string[]) public issuerCredentials;
    mapping(string => string[]) public holderCredentials;

    event CredentialIssued(
        string indexed credentialId,
        address indexed issuer,
        string holderDID,
        string cid,
        uint256 expiresAt,
        uint256 timestamp
    );

    event CredentialRevoked(
        string indexed credentialId,
        address indexed issuer,
        uint256 timestamp
    );

    event CredentialVerified(
        string indexed credentialId,
        bool isValid,
        uint256 timestamp
    );

    modifier onlyIssuer(string memory _credentialId) {
        require(
            msg.sender == credentials[_credentialId].issuer,
            "Only issuer can modify credential"
        );
        _;
    }

    function issueCredential(
        string memory _credentialId,
        string memory _cid,
        string memory _hash,
        string memory _holderDID,
        uint256 _expiresAt
    ) public {
        require(!credentialExists[_credentialId], "Credential already exists");
        require(bytes(_credentialId).length > 0, "Invalid credential ID");
        require(bytes(_cid).length > 0, "Invalid CID");
        require(bytes(_holderDID).length > 0, "Invalid holder DID");
        require(_expiresAt > block.timestamp, "Expiration must be in the future");

        credentials[_credentialId] = Credential({
            credentialId: _credentialId,
            cid: _cid,
            credentialHash: _hash,
            issuer: msg.sender,
            holderDID: _holderDID,
            issuedAt: block.timestamp,
            expiresAt: _expiresAt,
            revokedAt: 0,
            status: CredentialStatus.Active
        });

        credentialExists[_credentialId] = true;
        issuerCredentials[msg.sender].push(_credentialId);
        holderCredentials[_holderDID].push(_credentialId);

        emit CredentialIssued(
            _credentialId,
            msg.sender,
            _holderDID,
            _cid,
            _expiresAt,
            block.timestamp
        );
    }

    function revokeCredential(string memory _credentialId)
        public
        onlyIssuer(_credentialId)
    {
        require(credentialExists[_credentialId], "Credential does not exist");
        require(
            credentials[_credentialId].status == CredentialStatus.Active,
            "Credential is not active"
        );

        credentials[_credentialId].status = CredentialStatus.Revoked;
        credentials[_credentialId].revokedAt = block.timestamp;

        emit CredentialRevoked(_credentialId, msg.sender, block.timestamp);
    }

    function verifyCredential(string memory _credentialId) public returns (bool) {
        require(credentialExists[_credentialId], "Credential does not exist");

        Credential storage credential = credentials[_credentialId];
        bool isValid = credential.status == CredentialStatus.Active &&
            block.timestamp <= credential.expiresAt;

        emit CredentialVerified(_credentialId, isValid, block.timestamp);

        return isValid;
    }

    function getCredential(string memory _credentialId)
        public
        view
        returns (Credential memory)
    {
        require(credentialExists[_credentialId], "Credential does not exist");
        return credentials[_credentialId];
    }
}

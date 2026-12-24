rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null && request.auth.uid == "PASTE_ADMIN_UID";
    }
    match /places/{placeId} {
      allow read: if true;
      allow write: if isAdmin();
      match /photos/{photoId} {
        allow read: if true;
        allow write: if isAdmin();
      }
      match /comments/{commentId} {
        allow read: if true;
        allow create: if request.resource.data.keys().hasOnly(['name', 'text', 'createdAt'])
          && request.resource.data.name is string
          && request.resource.data.name.size() > 0 && request.resource.data.name.size() <= 40
          && request.resource.data.text is string
          && request.resource.data.text.size() > 0 && request.resource.data.text.size() <= 500
          && request.resource.data.createdAt == request.time;
        allow delete: if isAdmin();
      }
    }
  }
}

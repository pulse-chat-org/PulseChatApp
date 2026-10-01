import Intents
import UserNotifications

final class NotificationService: UNNotificationServiceExtension {
    private enum PayloadKey {
        static let senderId = "senderId"
        static let senderName = "senderName"
        static let senderAvatarUrl = "senderAvatarUrl"
        static let conversationId = "conversationId"
        static let content = "content"
    }

    private enum FallbackValue {
        static let senderName = "Pulse Chat"
        static let senderId = "unknown-sender"
        static let conversationId = "unknown-conversation"
    }

    private var contentHandler: ((UNNotificationContent) -> Void)?
    private var bestAttemptContent: UNMutableNotificationContent?

    override func didReceive(
        _ request: UNNotificationRequest,
        withContentHandler contentHandler: @escaping (UNNotificationContent) -> Void
    ) {
        self.contentHandler = contentHandler
        bestAttemptContent = request.content.mutableCopy()
            as? UNMutableNotificationContent

        guard let content = bestAttemptContent else {
            finish(with: request.content)
            return
        }

        let userInfo = request.content.userInfo
        let senderId = stringValue(
            for: PayloadKey.senderId,
            in: userInfo
        ) ?? FallbackValue.senderId
        let senderName = stringValue(
            for: PayloadKey.senderName,
            in: userInfo
        ) ?? FallbackValue.senderName
        let conversationId = stringValue(
            for: PayloadKey.conversationId,
            in: userInfo
        ) ?? FallbackValue.conversationId
        let messageContent = stringValue(
            for: PayloadKey.content,
            in: userInfo
        ) ?? content.body
        let avatarUrl = stringValue(
            for: PayloadKey.senderAvatarUrl,
            in: userInfo
        )

        loadAvatar(from: avatarUrl) { [weak self] avatarImage in
            self?.applyCommunicationNotification(
                content: content,
                senderId: senderId,
                senderName: senderName,
                conversationId: conversationId,
                messageContent: messageContent,
                avatarImage: avatarImage
            )
        }
    }

    override func serviceExtensionTimeWillExpire() {
        guard let bestAttemptContent else {
            return
        }

        finish(with: bestAttemptContent)
    }

    private func applyCommunicationNotification(
        content: UNMutableNotificationContent,
        senderId: String,
        senderName: String,
        conversationId: String,
        messageContent: String,
        avatarImage: INImage?
    ) {
        let senderHandle = INPersonHandle(
            value: senderId,
            type: .unknown
        )

        let sender = INPerson(
            personHandle: senderHandle,
            nameComponents: nil,
            displayName: senderName,
            image: avatarImage,
            contactIdentifier: nil,
            customIdentifier: senderId
        )

        let intent = INSendMessageIntent(
            recipients: nil,
            outgoingMessageType: .outgoingMessageText,
            content: messageContent,
            speakableGroupName: nil,
            conversationIdentifier: conversationId,
            serviceName: nil,
            sender: sender,
            attachments: nil
        )

        let interaction = INInteraction(
            intent: intent,
            response: nil
        )
        interaction.direction = .incoming

        interaction.donate { [weak self] _ in
            do {
                let updatedContent = try content.updating(from: intent)
                self?.finish(with: updatedContent)
            } catch {
                self?.finish(with: content)
            }
        }
    }

    private func loadAvatar(
        from urlString: String?,
        completion: @escaping (INImage?) -> Void
    ) {
        guard
            let urlString,
            let url = URL(string: urlString)
        else {
            completion(nil)
            return
        }

        URLSession.shared.dataTask(with: url) { data, _, _ in
            guard let data else {
                completion(nil)
                return
            }

            completion(INImage(imageData: data))
        }.resume()
    }

    private func stringValue(
        for key: String,
        in userInfo: [AnyHashable: Any]
    ) -> String? {
        guard let value = userInfo[key] as? String, !value.isEmpty else {
            return nil
        }

        return value
    }

    private func finish(with content: UNNotificationContent) {
        guard let contentHandler else {
            return
        }

        self.contentHandler = nil
        contentHandler(content)
    }
}

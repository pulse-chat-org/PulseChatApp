package com.pulsechatapp.notification

import android.app.Notification
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Person
import android.content.Context
import android.content.Intent
import android.content.pm.ShortcutInfo
import android.content.pm.ShortcutManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.drawable.Icon
import android.net.Uri
import android.os.Build
import android.util.LruCache
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import com.pulsechatapp.MainActivity
import com.pulsechatapp.R
import java.net.URL
import java.util.concurrent.Executors

class ConversationNotificationModule(
  private val context: ReactApplicationContext,
) : ReactContextBaseJavaModule(context) {

  private val executor = Executors.newSingleThreadExecutor()
  private val avatarCache = object : LruCache<String, Bitmap>(AVATAR_CACHE_BYTES) {
    override fun sizeOf(key: String, value: Bitmap): Int = value.byteCount
  }

  override fun getName(): String = MODULE_NAME

  @ReactMethod
  fun displayConversationNotification(
    notificationId: String,
    conversationId: String,
    senderName: String,
    senderAvatarUrl: String?,
    messages: ReadableArray,
    promise: Promise,
  ) {
    executor.execute {
      try {
        val avatar = loadAvatar(senderAvatarUrl)
        val notificationAvatar = avatar?.let(::addBadgeBackground)
        val shortcutId = "$SHORTCUT_PREFIX$conversationId"
        publishConversationShortcut(
          shortcutId,
          conversationId,
          senderName,
          notificationAvatar,
        )
        val notification = createNotification(
          shortcutId,
          conversationId,
          senderName,
          notificationAvatar,
          messages,
        )
        notificationManager.notify(notificationId.hashCode(), notification)
        promise.resolve(null)
      } catch (error: Exception) {
        promise.reject(DISPLAY_ERROR_CODE, error)
      }
    }
  }

  @ReactMethod
  fun isConversationNotificationDisplayed(notificationId: String, promise: Promise) {
    val displayed = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      notificationManager.activeNotifications.any { it.id == notificationId.hashCode() }
    } else {
      false
    }
    promise.resolve(displayed)
  }

  @ReactMethod
  fun cancelConversationNotification(notificationId: String, promise: Promise) {
    notificationManager.cancel(notificationId.hashCode())
    promise.resolve(null)
  }

  private fun createNotification(
    shortcutId: String,
    conversationId: String,
    senderName: String,
    avatar: Bitmap?,
    messages: ReadableArray,
  ): Notification {
    val currentUser = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      Person.Builder().setKey(CURRENT_USER_KEY).setName(CURRENT_USER_NAME).build()
    } else {
      null
    }
    val sender = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      Person.Builder()
        .setKey(senderName)
        .setName(senderName)
        .setIcon(avatar?.let(Icon::createWithAdaptiveBitmap))
        .build()
    } else {
      null
    }
    val style = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      Notification.MessagingStyle(currentUser!!)
    } else {
      @Suppress("DEPRECATION")
      Notification.MessagingStyle(CURRENT_USER_NAME)
    }

    for (index in 0 until messages.size()) {
      val message = messages.getMap(index) ?: continue
      val text = message.getString(MESSAGE_TEXT_KEY) ?: continue
      val timestamp = message.getDouble(MESSAGE_TIMESTAMP_KEY).toLong()
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        style.addMessage(Notification.MessagingStyle.Message(text, timestamp, sender))
      } else {
        @Suppress("DEPRECATION")
        style.addMessage(Notification.MessagingStyle.Message(text, timestamp, senderName))
      }
    }

    val launchIntent = Intent(
      Intent.ACTION_VIEW,
      Uri.parse("$CONVERSATION_DEEP_LINK_PREFIX$conversationId"),
      context,
      MainActivity::class.java,
    ).apply {
      flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
    }
    val contentIntent = PendingIntent.getActivity(
      context,
      conversationId.hashCode(),
      launchIntent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(context, MESSAGE_CHANNEL_ID)
    } else {
      @Suppress("DEPRECATION")
      Notification.Builder(context)
    }

    builder
      .setSmallIcon(R.drawable.ic_notification)
      .setColor(context.getColor(R.color.notification_icon_color))
      .setCategory(Notification.CATEGORY_MESSAGE)
      .setStyle(style)
      .setContentIntent(contentIntent)
      .setAutoCancel(true)

    avatar?.let(builder::setLargeIcon)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      builder.setShortcutId(shortcutId)
    }

    return builder.build()
  }

  private fun publishConversationShortcut(
    shortcutId: String,
    conversationId: String,
    senderName: String,
    avatar: Bitmap?,
  ) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
      return
    }

    val shortcutManager = context.getSystemService(ShortcutManager::class.java)
    val icon = avatar?.let(Icon::createWithAdaptiveBitmap)
      ?: Icon.createWithResource(context, R.mipmap.ic_launcher)
    val person = Person.Builder()
      .setKey(senderName)
      .setName(senderName)
      .setIcon(icon)
      .build()
    val intent = Intent(
      Intent.ACTION_VIEW,
      Uri.parse("$CONVERSATION_DEEP_LINK_PREFIX$conversationId"),
      context,
      MainActivity::class.java,
    )
    val shortcut = ShortcutInfo.Builder(context, shortcutId)
      .setShortLabel(senderName)
      .setLongLabel(senderName)
      .setIcon(icon)
      .setIntent(intent)
      .setLongLived(true)
      .setPersons(arrayOf(person))
      .build()

    shortcutManager.pushDynamicShortcut(shortcut)
  }

  private fun loadAvatar(avatarUrl: String?): Bitmap? {
    if (avatarUrl.isNullOrBlank()) {
      return null
    }
    avatarCache.get(avatarUrl)?.let { return it }

    return runCatching {
      URL(avatarUrl).openConnection().run {
        connectTimeout = NETWORK_TIMEOUT_MS
        readTimeout = NETWORK_TIMEOUT_MS
        getInputStream().use { stream ->
          val bytes = stream.readBytes()
          val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
          BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
          if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return@use null
          var sample = 1
          while (maxOf(bounds.outWidth, bounds.outHeight) / sample > AVATAR_PIXEL_SIZE) {
            sample *= 2
          }
          val options = BitmapFactory.Options().apply { inSampleSize = sample }
          BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)?.also {
            avatarCache.put(avatarUrl, it)
          }
        }
      }
    }.getOrNull()
  }

  private fun addBadgeBackground(avatar: Bitmap): Bitmap {
    val badgedAvatar = avatar.copy(Bitmap.Config.ARGB_8888, true)
    val canvas = Canvas(badgedAvatar)
    val shortestSide = minOf(badgedAvatar.width, badgedAvatar.height).toFloat()
    val badgeCenter = shortestSide * BADGE_CENTER_RATIO
    val badgeRadius = shortestSide * BADGE_RADIUS_RATIO
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      color = Color.WHITE
      style = Paint.Style.FILL
    }

    canvas.drawCircle(badgeCenter, badgeCenter, badgeRadius, paint)
    return badgedAvatar
  }

  private val notificationManager: NotificationManager
    get() = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

  private companion object {
    const val MODULE_NAME = "ConversationNotification"
    const val DISPLAY_ERROR_CODE = "conversation_notification_display_failed"
    const val MESSAGE_CHANNEL_ID = "messages"
    const val MESSAGE_TEXT_KEY = "text"
    const val MESSAGE_TIMESTAMP_KEY = "timestamp"
    const val CURRENT_USER_KEY = "current-user"
    const val CURRENT_USER_NAME = "You"
    const val SHORTCUT_PREFIX = "message-conversation:"
    const val CONVERSATION_DEEP_LINK_PREFIX = "pulsechat://conversation/"
    const val NETWORK_TIMEOUT_MS = 5_000
    const val AVATAR_CACHE_BYTES = 2 * 1024 * 1024
    const val AVATAR_PIXEL_SIZE = 320
    const val BADGE_CENTER_RATIO = 0.82f
    const val BADGE_RADIUS_RATIO = 0.2f
  }
}

package com.mucdem.reader.ui

import android.os.Bundle
import android.view.LayoutInflater
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.mucdem.reader.data.StoryDatabaseHelper
import com.mucdem.reader.databinding.ActivityAboutBinding
import com.mucdem.reader.databinding.DialogEditAuthorBinding
import com.mucdem.reader.model.AuthorProfile
import com.mucdem.reader.prefs.ReaderPreferencesManager

class AboutActivity : AppCompatActivity() {

    private lateinit var binding: ActivityAboutBinding
    private lateinit var prefsManager: ReaderPreferencesManager
    private lateinit var dbHelper: StoryDatabaseHelper

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityAboutBinding.inflate(layoutInflater)
        setContentView(binding.root)

        prefsManager = ReaderPreferencesManager(this)
        dbHelper = StoryDatabaseHelper(this)

        binding.btnBackAbout.setOnClickListener { finish() }
        binding.btnEditAuthor.setOnClickListener { showEditAuthorDialog() }

        renderInfo()
    }

    private fun renderInfo() {
        val profile = prefsManager.loadAuthorProfile()
        binding.tvAuthorName.text = profile.fullName
        binding.tvAuthorRole.text = profile.role
        binding.tvAuthorStudentId.text = profile.studentId
        binding.tvAuthorClass.text = profile.className
        binding.tvAuthorCourse.text = profile.courseName
        binding.tvAuthorEmail.text = profile.email
        binding.tvAuthorGithub.text = profile.githubUrl
        binding.tvAuthorBio.text = profile.bio

        val storiesCount = dbHelper.getAllStories(null, null).size
        val chaptersCount = dbHelper.countChapters()
        val bookmarksCount = dbHelper.countBookmarks()
        binding.tvProjectStats.text =
            "$storiesCount truyện · $chaptersCount chương · $bookmarksCount dấu trang đang lưu trên máy"
    }

    private fun showEditAuthorDialog() {
        val current = prefsManager.loadAuthorProfile()
        val dialogBinding = DialogEditAuthorBinding.inflate(LayoutInflater.from(this))

        dialogBinding.etFullName.setText(current.fullName)
        dialogBinding.etStudentId.setText(current.studentId)
        dialogBinding.etClassName.setText(current.className)
        dialogBinding.etCourseName.setText(current.courseName)
        dialogBinding.etRole.setText(current.role)
        dialogBinding.etEmail.setText(current.email)
        dialogBinding.etGithub.setText(current.githubUrl)
        dialogBinding.etBio.setText(current.bio)

        AlertDialog.Builder(this)
            .setTitle("Chỉnh sửa thông tin tác giả")
            .setView(dialogBinding.root)
            .setNegativeButton("Hủy", null)
            .setPositiveButton("Lưu") { _, _ ->
                val updated = AuthorProfile(
                    fullName = dialogBinding.etFullName.text?.toString()?.trim().orEmpty().ifEmpty { current.fullName },
                    studentId = dialogBinding.etStudentId.text?.toString()?.trim().orEmpty(),
                    className = dialogBinding.etClassName.text?.toString()?.trim().orEmpty(),
                    courseName = dialogBinding.etCourseName.text?.toString()?.trim().orEmpty(),
                    penName = current.penName,
                    role = dialogBinding.etRole.text?.toString()?.trim().orEmpty(),
                    location = current.location,
                    email = dialogBinding.etEmail.text?.toString()?.trim().orEmpty(),
                    githubUrl = dialogBinding.etGithub.text?.toString()?.trim().orEmpty(),
                    bio = dialogBinding.etBio.text?.toString()?.trim().orEmpty()
                )
                prefsManager.saveAuthorProfile(updated)
                renderInfo()
                Toast.makeText(this, "Đã cập nhật hồ sơ tác giả", Toast.LENGTH_SHORT).show()
            }
            .show()
    }
}

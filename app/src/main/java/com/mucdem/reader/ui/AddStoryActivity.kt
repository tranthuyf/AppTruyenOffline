package com.mucdem.reader.ui

import android.content.Intent
import android.os.Bundle
import android.widget.ArrayAdapter
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import com.mucdem.reader.data.StoryDatabaseHelper
import com.mucdem.reader.data.StoryFileImporter
import com.mucdem.reader.databinding.ActivityAddStoryBinding
import com.mucdem.reader.model.Chapter
import com.mucdem.reader.model.Story

class AddStoryActivity : AppCompatActivity() {

    private lateinit var binding: ActivityAddStoryBinding
    private lateinit var dbHelper: StoryDatabaseHelper

    private val genreOptions = listOf("Đời thường", "Kỳ ảo", "Viễn tưởng", "Kiếm hiệp", "Tản văn", "Lịch sử")
    private var importedChapters: List<Chapter>? = null

    private val filePickerLauncher =
        registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
            if (uri == null) return@registerForActivityResult
            try {
                val rawText = StoryFileImporter.readTextFromUri(this, uri)
                val guessedTitle = StoryFileImporter.resolveDisplayName(this, uri)
                val tempId = "import-${System.currentTimeMillis()}"
                val split = StoryFileImporter.splitIntoChapters(tempId, rawText, guessedTitle)

                importedChapters = split
                if (binding.etTitle.text.isNullOrBlank()) {
                    binding.etTitle.setText(guessedTitle)
                }
                binding.etContent.setText(rawText)
                binding.tvImportStatus.text = "Đã tách tự động ${split.size} chương từ tệp \"$guessedTitle\"."
            } catch (e: Exception) {
                Toast.makeText(this, "Không đọc được file: ${e.message}", Toast.LENGTH_LONG).show()
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityAddStoryBinding.inflate(layoutInflater)
        setContentView(binding.root)

        dbHelper = StoryDatabaseHelper(this)

        binding.btnBackAdd.setOnClickListener { finish() }

        val spinnerAdapter = ArrayAdapter(this, android.R.layout.simple_spinner_dropdown_item, genreOptions)
        binding.spinnerGenre.adapter = spinnerAdapter

        binding.btnPickFile.setOnClickListener {
            filePickerLauncher.launch(arrayOf("text/plain", "text/markdown", "*/*"))
        }

        binding.btnSaveStory.setOnClickListener { saveStory() }
    }

    private fun saveStory() {
        val title = binding.etTitle.text?.toString()?.trim().orEmpty()
        val author = binding.etAuthor.text?.toString()?.trim().orEmpty().ifEmpty { "Chưa rõ tác giả" }
        val genre = binding.spinnerGenre.selectedItem?.toString() ?: "Đời thường"
        val synopsis = binding.etSynopsis.text?.toString()?.trim().orEmpty()
        val rawContent = binding.etContent.text?.toString()?.trim().orEmpty()

        if (title.isEmpty()) {
            binding.etTitle.error = "Vui lòng nhập tên truyện"
            return
        }
        if (rawContent.isEmpty()) {
            binding.etContent.error = "Vui lòng nhập hoặc chọn tệp nội dung truyện"
            return
        }

        val storyId = "story-${System.currentTimeMillis()}"
        val chapters = importedChapters?.mapIndexed { idx, ch ->
            ch.copy(id = "$storyId-ch-${idx + 1}", storyId = storyId, index = idx)
        } ?: StoryFileImporter.splitIntoChapters(storyId, rawContent, "Chương 1")

        val finalSynopsis = synopsis.ifEmpty {
            rawContent.take(140).replace('\n', ' ') + if (rawContent.length > 140) "..." else ""
        }

        val story = Story(
            id = storyId,
            title = title,
            author = author,
            genre = genre,
            synopsis = finalSynopsis,
            isFavorite = false,
            updatedAt = System.currentTimeMillis(),
            chapterCount = chapters.size
        )

        dbHelper.saveStory(story, chapters)
        Toast.makeText(this, "Đã lưu \"$title\" (${chapters.size} chương) offline", Toast.LENGTH_SHORT).show()

        val intent = Intent(this, ReaderActivity::class.java)
        intent.putExtra(ReaderActivity.EXTRA_STORY_ID, storyId)
        startActivity(intent)
        finish()
    }
}

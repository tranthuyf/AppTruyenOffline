package com.mucdem.reader.ui

import android.content.Intent
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.View
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import com.google.android.material.chip.Chip
import com.mucdem.reader.R
import com.mucdem.reader.data.StoryDatabaseHelper
import com.mucdem.reader.databinding.ActivityMainBinding
import com.mucdem.reader.model.ReadingProgress
import com.mucdem.reader.model.Story

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var dbHelper: StoryDatabaseHelper
    private lateinit var adapter: StoryAdapter

    private var selectedGenre: String = "Tất cả"
    private var searchQuery: String = ""

    private val genres = listOf("Tất cả", "Yêu thích", "Kỳ ảo", "Đời thường", "Viễn tưởng", "Kiếm hiệp", "Tản văn")

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        dbHelper = StoryDatabaseHelper(this)

        adapter = StoryAdapter(
            onOpen = { story -> openReader(story) },
            onToggleFavorite = { story ->
                dbHelper.toggleFavorite(story.id, !story.isFavorite)
                reloadStories()
            },
            onDelete = { story -> confirmDeleteStory(story) }
        )

        binding.rvStories.layoutManager = LinearLayoutManager(this)
        binding.rvStories.adapter = adapter

        setupGenreChips()
        setupSearch()
        setupBottomNav()

        binding.fabAddStory.setOnClickListener {
            startActivity(Intent(this, AddStoryActivity::class.java))
        }
    }

    override fun onResume() {
        super.onResume()
        binding.bottomNav.selectedItemId = R.id.nav_library
        reloadStories()
    }

    private fun setupGenreChips() {
        binding.chipGroupGenres.removeAllViews()
        genres.forEachIndexed { index, genre ->
            val chip = Chip(this).apply {
                text = genre
                isCheckable = true
                isChecked = index == 0
                setOnClickListener {
                    selectedGenre = genre
                    reloadStories()
                }
            }
            binding.chipGroupGenres.addView(chip)
        }
    }

    private fun setupSearch() {
        binding.etSearch.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                searchQuery = s?.toString().orEmpty()
                reloadStories()
            }
            override fun afterTextChanged(s: Editable?) = Unit
        })
    }

    private fun setupBottomNav() {
        binding.bottomNav.setOnItemSelectedListener { item ->
            when (item.itemId) {
                R.id.nav_library -> true
                R.id.nav_add -> {
                    startActivity(Intent(this, AddStoryActivity::class.java))
                    false
                }
                R.id.nav_about -> {
                    startActivity(Intent(this, AboutActivity::class.java))
                    false
                }
                else -> false
            }
        }
    }

    private fun reloadStories() {
        val list = dbHelper.getAllStories(selectedGenre, searchQuery)
        val progressMap = mutableMapOf<String, ReadingProgress>()
        list.forEach { story ->
            dbHelper.getProgress(story.id)?.let { progressMap[story.id] = it }
        }

        val totalChapters = dbHelper.countChapters()
        binding.tvLibrarySummary.text = "${list.size} truyện hiển thị · $totalChapters chương offline"

        adapter.submitData(list, progressMap)
        binding.tvEmptyState.visibility = if (list.isEmpty()) View.VISIBLE else View.GONE
        binding.rvStories.visibility = if (list.isEmpty()) View.GONE else View.VISIBLE
    }

    private fun openReader(story: Story) {
        val intent = Intent(this, StoryDetailActivity::class.java)
        intent.putExtra(StoryDetailActivity.EXTRA_STORY_ID, story.id)
        startActivity(intent)
    }

    private fun confirmDeleteStory(story: Story) {
        AlertDialog.Builder(this)
            .setTitle("Xóa truyện")
            .setMessage("Bạn có chắc muốn xóa \"${story.title}\" khỏi bộ nhớ offline?")
            .setNegativeButton("Hủy", null)
            .setPositiveButton("Xóa") { _, _ ->
                dbHelper.deleteStory(story.id)
                reloadStories()
            }
            .show()
    }
}

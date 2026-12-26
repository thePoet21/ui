import { test } from 'node:test'
import assert from 'node:assert/strict'
import { convert } from '../src/convert.js'
import { rewritePhp } from '../src/laravel.js'

const page = (blade) => convert(blade, 'users.index')

test('layout, loop, echo and pagination', () => {
  const r = page(`@extends('layouts.app')
@section('title', 'Users')
@section('content')
  @forelse($users as $user)
    <p class="row">{{ $user->name }}</p>
  @empty
    <p>None</p>
  @endforelse
  {{ $users->links() }}
@endsection`)
  assert.equal(r.target, 'Pages/Users/Index')
  assert.match(r.code, /import AppLayout from '@\/Layouts\/App'/)
  assert.match(r.code, /entries\(users\?\.data\)/)
  assert.match(r.code, /<p className="row">\{user\?\.name\}<\/p>/)
  assert.match(r.code, /<Pagination links=\{users\?\.links\}/)
  assert.deepEqual(r.todos, [])
})

test('forms use Inertia Form with the spoofed method and old() defaults', () => {
  const r = page(`<form method="POST" action="{{ route('users.update', $user) }}">
  @csrf @method('PUT')
  <input name="name" value="{{ old('name', $user->name) }}">
  <select name="role">@foreach($roles as $role)<option value="{{ $role->id }}" @selected(old('role', $user->role_id) == $role->id)>{{ $role->name }}</option>@endforeach</select>
  @error('name') <span>{{ $message }}</span> @enderror
</form>`)
  assert.match(r.code, /<Form method="put" action=\{route\("users.update", user\)\}>/)
  assert.match(r.code, /defaultValue=\{user\?\.name\}/)
  assert.match(r.code, /<select defaultValue=\{user\?\.role_id \?\? ''\}/)
  assert.match(r.code, /errors\["name"\]/)
  assert.doesNotMatch(r.code, /csrf/)
})

test('content behind an unconvertible condition is left out, not shown', () => {
  const r = page(`@if($user->isAdmin())<button>Delete everything</button>@endif`)
  assert.doesNotMatch(r.code, /<button>/)
  assert.equal(r.todos.length, 1)
})

test('controllers: with(), compact(), return types and imports', () => {
  const { code } = rewritePhp(`<?php
namespace App\\Http\\Controllers;

use Illuminate\\View\\View;

class UserController
{
    public function index(): View
    {
        return view('users.index', compact('users'))->with('total', 5);
    }

    public function pdf()
    {
        return view('users.pdf'); // view('users.index')
    }
}
`, new Set(['users.index']))
  assert.match(code, /Inertia::render\('Users\/Index', \[\.\.\.compact\('users'\), 'total' => 5\]\)/)
  assert.match(code, /index\(\): \\Inertia\\Response/)
  assert.match(code, /use Inertia\\Inertia;/)
  assert.match(code, /return view\('users\.pdf'\); \/\/ view\('users\.index'\)/)
})

test('routes: Route::view and closures', () => {
  const { code } = rewritePhp(`<?php
use Illuminate\\Support\\Facades\\Route;

Route::view('/about', 'about');
Route::get('/', fn () => view('welcome'));
`, new Set(['about', 'welcome']))
  assert.match(code, /Route::inertia\('\/about', 'About'\);/)
  assert.match(code, /fn \(\) => Inertia::render\('Welcome'\)\);/)
})

test('conditions in class/style, an $index key, and numeric view names', () => {
  const r = convert(`<div class="a @if($on) b @else c @endif" style="color: {{ $color }}">
@foreach($rows as $index => $row)<i>{{ $index }}</i>@endforeach</div>`, '2fa')
  assert.match(r.code, /function Page2fa/)
  assert.match(r.code, /style=\{css\(`color: /)
  assert.match(r.code, /\(on\) \? ` b ` : ` c `/)
  assert.match(r.code, /\[index, row\], index1/)
  assert.deepEqual(r.todos, [])
})
